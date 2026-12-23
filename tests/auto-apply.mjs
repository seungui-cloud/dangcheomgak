// 서버를 켠 상태에서 실행한다: npm run test:apply
// 서초구 폼과 같은 구조의 가짜 페이지로 시험한다. 실제 사이트 접속은 막아 두어 응모가 접수되지 않는다.
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright-core";

const SITE = process.env.SITE_URL ?? "http://localhost:3210";
const shots = process.env.SHOTS;
let extraField = "";
const received = [];

const formPage = () => `<!doctype html><meta charset="utf-8"><title>가짜 폼</title>
<form id="PollUserFVo" method="post" action="/site/seocho/ex/poll/PollUserFForm.do">
  <input type="hidden" name="plIdx" value="PL00000250">
  <input id="puHp1" name="puHp1" maxlength="4"><input id="puHp2" name="puHp2" maxlength="4"><input id="puHp3" name="puHp3" maxlength="4">
  <label for="PQ00001724">"2027년 새해 소원"을 보내주세요</label><textarea id="PQ00001724" name="PQ00001724" maxlength="1300"></textarea>
  <label for="PQ00001726">성명</label><input type="text" id="PQ00001726" name="PQ00001726" maxlength="1000">
  <label for="PQ00001727">거주지</label><input type="text" id="PQ00001727" name="PQ00001727" maxlength="1000">
  <input type="radio" id="PQ00001728_1" name="PQ00001728" value="1"><label for="PQ00001728_1">만 14세 이상임</label>
  ${extraField}
  <div class="regist-agree"><strong>수집 항목 : </strong> <b>이름, 휴대폰번호</b> <strong>보유·이용 기간 :</strong> <b>설문조사(온라인 투표) 종료 후 1년</b>
    <p id="label_radioAgree">위 글 등록을 위해 기입하신 <em>개인정보수집 이용</em>에 동의 하십니까?</p>
    <input type="radio" id="agreeChk" name="agreeChk" value="Y"><input type="radio" name="agreeChk" value="N" checked></div>
  <input type="submit" value="저장" onclick="doReg();return false;">
</form>
<script>function doReg(){ const f=document.getElementById("PollUserFVo"); f.action="/site/seocho/ex/poll/PollUserFReg.do"; f.submit(); }</script>`;

// 방송통계 OX 퀴즈처럼 <form> 없이 버튼으로 보내고, 확인 창을 띄운 뒤 같은 페이지에 접수 안내를 보여 주는 폼
const oxReceived = [];
const oxPage = `<!doctype html><meta charset="utf-8"><title>가짜 OX 퀴즈</title>
<p id="q">Q. 시험 문제</p>
<div id="applyModal" style="display:none">
  <label><input type="radio" name="apAns" value="O">O</label><label><input type="radio" name="apAns" value="X">X</label>
  <label class="agree"><input type="checkbox" id="agree">이벤트를 위한 개인정보 활용에 동의합니다. [필수]</label>
  <label for="word">정답</label><input id="word" type="text" maxlength="20">
  <label for="uName">이름</label><input id="uName" type="text" maxlength="20">
  <label for="uPhone">휴대전화번호</label><input id="uPhone" type="tel" maxlength="13">
  <p id="mErr"></p><button type="button" id="mSubmit">응모하기</button>
</div>
<div id="mDone" style="display:none">응모가 완료되었습니다</div>
<script>
  const ph = document.getElementById("uPhone");
  ph.addEventListener("input", () => { const d = ph.value.replace(/\\D/g, ""); ph.value = d.slice(0,3) + "-" + d.slice(3,7) + "-" + d.slice(7,11); });
  document.getElementById("mSubmit").addEventListener("click", () => {
    const picked = document.querySelector("input[name=apAns]:checked");
    if (!picked || !document.getElementById("agree").checked) return;
    if (!confirm("이벤트에 참여하시겠습니까?")) return;
    fetch("/ox-quiz/insert", { method: "POST", body: new URLSearchParams({ name: document.getElementById("uName").value, phone: ph.value.replace(/\\D/g, ""), answer: picked.value, word: document.getElementById("word").value }) })
      .then((response) => response.json())
      .then(({ retry }) => {
        // 네이버 폼의 INVALID_PARAM처럼, 다시 내면 받아 주는 거절 알림 창
        if (retry) return document.body.insertAdjacentHTML("beforeend", "<div id='retry'><p>설문 상태가 변경되어 답변 제출에 실패하였습니다. 다시 확인 후 제출해주세요.</p><button type='button' onclick='this.parentElement.remove()'>확인</button></div>");
        document.getElementById("mDone").style.display = "block";
      });
  });
</script>`;
const oxEvent = {
  id: "test-ox", title: "가짜 OX 퀴즈", host: "시험", url: "https://www.seocho.go.kr/ox-quiz", prize: "", deadline: "2099-12-31",
  announceDate: "", method: "quiz", fields: ["name", "phone"], tasks: [], note: "", verifiedAt: "2026-12-18",
  auto: {
    questions: [],
    consents: [{ label: "개인정보 활용에 동의해요", detail: "정답 O로 응모해요." }],
    recipe: {
      form: "#applyModal",
      expect: [{ selector: "#q", text: "시험 문제" }, { selector: ".agree", text: "개인정보 활용에 동의" }],
      fields: [
        { selector: "#word", value: "text:시민" },
        { selector: "#uName", value: "profile.name" },
        { selector: "#uPhone", value: "profile.phone" },
      ],
      checks: [{ selector: "input[name=apAns][value=O]" }, { selector: "#agree" }],
      submit: "#mSubmit",
      confirm: "이벤트에 참여하시겠습니까?",
      done: { selector: "#mDone", text: "응모가 완료되었습니다" },
    },
  },
};
let oxOpenedAt = 0;
let oxRejectedOnce = false;
function oxRoute(route) {
  const request = route.request();
  if (request.method() === "POST") {
    // 페이지가 열린 뒤 5초가 지나야 제출한다(너무 빨리 내면 거절하는 폼이 있다).
    assert.ok(Date.now() - oxOpenedAt >= 4800, `너무 빨리 제출했어요: ${Date.now() - oxOpenedAt}ms`);
    // 처음 한 번은 다시 내라고 거절한다. 확장은 알림 창을 닫고 다시 채워 낸다.
    if (!oxRejectedOnce) {
      oxRejectedOnce = true;
      oxOpenedAt = Date.now();
      return route.fulfill({ contentType: "application/json", body: '{"retry":true}' });
    }
    oxReceived.push(Object.fromEntries(new URLSearchParams(request.postData())));
    return route.fulfill({ contentType: "application/json", body: "{}" });
  }
  oxOpenedAt = Date.now();
  return route.fulfill({ contentType: "text/html; charset=utf-8", body: oxPage });
}

// 구글 폼처럼 선택지가 <input>이 아닌 div이고, '다음'을 누르면 서버가 다음 섹션을 보내 주는 여러 화면 폼.
// 6번에 '예'라고 답하면 6-1 화면이 끼어든다.
const gformReceived = [];
const gformQuestion = (id, title, inner) =>
  `<div role="listitem"><div data-params="%.@.[9${id},&quot;${title}&quot;,null,2,[[${id},[]]]]"><div class="title">${title}</div>${inner}</div></div>`;
const gformRadios = (id, options) =>
  `<div role="radiogroup">${options.map((o) => `<div role="radio" data-value="${o}" aria-checked="false" aria-disabled="true" tabindex="0">${o}</div>`).join("")}</div><input type="hidden" name="entry.${id}">`;
const gformText = (id) => `<input type="text" class="whsOnd" aria-label="내 답변" name="entry.${id}">`;
const gformPage = (body, kept, button) => `<!doctype html><meta charset="utf-8"><title>가짜 구글 폼</title>
<form id="mG61Hd" action="/gform/formResponse" method="POST"><div role="list">${body}</div>
${Object.entries(kept).map(([k, v]) => `<input type="hidden" name="${k}" value="${v}">`).join("")}
<input type="hidden" name="continue" value="${button === "다음" ? 1 : ""}">
<div role="button" tabindex="0" id="go"><span>${button}</span></div><div role="button" tabindex="0"><span>양식 지우기</span></div></form>
<script>
// 진짜 구글 폼처럼 선택지는 잠긴 채로 그려지고, 스크립트를 다 불러온 뒤(처음 여는 기기에서는 느리다) 풀린다.
setTimeout(() => document.querySelectorAll("[role=radio]").forEach((r) => r.removeAttribute("aria-disabled")), 2500);
document.querySelectorAll("[role=radio]").forEach((r) => r.addEventListener("click", () => {
  if (r.hasAttribute("aria-disabled")) return;
  const group = r.parentElement;
  group.querySelectorAll("[role=radio]").forEach((x) => x.setAttribute("aria-checked", String(x === r)));
  group.nextElementSibling.value = r.dataset.value;
}));
document.getElementById("go").addEventListener("click", () => {
  const empty = [...document.querySelectorAll("[role=radiogroup] + input")].some((i) => !i.value);
  if (empty) return document.body.insertAdjacentHTML("beforeend", "<p>필수 질문입니다.</p>");
  document.getElementById("mG61Hd").submit();
});
</script>`;
const gformScreens = {
  first: () => gformPage(gformQuestion(111, "1. 귀하의 성별은 무엇입니까?", gformRadios(111, ["남성", "여성"])) +
    gformQuestion(222, "6. 위원회를 알고 계셨습니까?", gformRadios(222, ["예", "아니오"])), {}, "다음"),
  route: (kept) => gformPage(gformQuestion(333, "6-1. 어떤 경로로 알게 되셨습니까?", gformText(333)), kept, "다음"),
  last: (kept) => gformPage(gformQuestion(444, "연락 가능한 휴대전화 번호를 입력해 주십시오.", gformText(444)) +
    gformQuestion(555, "개인정보 이용에 동의하십니까?", gformRadios(555, ["동의합니다", "동의하지 않습니다"])) +
    gformQuestion(666, "바라는 점이 있으신가요?", `<textarea name="entry.666" aria-label="내 답변"></textarea>`) +
    // 네이버 폼처럼 다른 화면의 칸을 미리 그려 두고 숨긴 경우. 보이지 않는 칸은 모르는 질문으로 보지 않는다.
    `<div hidden><textarea aria-label="다른 화면의 칸"></textarea></div>`, kept, "제출"),
};
function gformRoute(route) {
  const request = route.request();
  const html = (body) => route.fulfill({ contentType: "text/html; charset=utf-8", body });
  if (request.method() !== "POST") return html(gformScreens.first());
  const data = Object.fromEntries(new URLSearchParams(request.postData()));
  const { continue: more, ...entries } = data;
  if (!more) {
    gformReceived.push(entries);
    return html(`<!doctype html><meta charset="utf-8"><div class="vHW8K">응답이 기록되었습니다.</div>`);
  }
  if (entries["entry.222"] === "예" && !("entry.333" in entries)) return html(gformScreens.route(entries));
  return html(gformScreens.last(entries));
}
const gformQuestionSelector = (id) => `[data-params*="[${id},"]`;
const gformNext = { selector: "[role=button]", text: "다음" };
const gformEvent = {
  id: "test-gform", title: "가짜 구글 폼 설문", host: "시험", url: "https://www.seocho.go.kr/gform-info", prize: "", deadline: "2099-12-31",
  announceDate: "", method: "survey", fields: ["phone"], tasks: [], note: "", verifiedAt: "2026-12-18",
  auto: {
    questions: [
      { id: "gender", label: "성별", hint: "", maxLength: 10, options: ["남성", "여성"] },
      { id: "aware", label: "위원회를 알고 계셨나요?", hint: "", maxLength: 10, options: ["예", "아니오"] },
      { id: "route", label: "알게 된 경로", hint: "", maxLength: 100, optional: true },
      { id: "wish", label: "바라는 점", hint: "", maxLength: 500, multiline: true, optional: true },
    ],
    consents: [{ label: "개인정보 이용에 동의해요", detail: "휴대전화 번호" }],
    recipe: {
      url: "https://www.seocho.go.kr/gform/viewform",
      pages: [
        {
          form: "#mG61Hd",
          expect: [{ selector: "[role=listitem]", text: "1. 귀하의 성별은" }],
          fields: [
            { selector: gformQuestionSelector(111), value: "answer.gender" },
            { selector: gformQuestionSelector(222), value: "answer.aware" },
          ],
          checks: [],
          next: gformNext,
        },
        {
          form: "#mG61Hd",
          expect: [{ selector: "[role=listitem]", text: "6-1. 어떤 경로로" }],
          fields: [{ selector: gformQuestionSelector(333), value: "answer.route", optional: true }],
          checks: [],
          next: gformNext,
        },
      ],
      form: "#mG61Hd",
      expect: [{ selector: "[role=listitem]", text: "연락 가능한 휴대전화 번호" }],
      fields: [
        { selector: gformQuestionSelector(444), value: "profile.phone" },
        { selector: gformQuestionSelector(555), value: "text:동의합니다" },
        { selector: gformQuestionSelector(666), value: "answer.wish", optional: true },
      ],
      checks: [],
      submit: { selector: "[role=button]", text: "제출" },
      done: { selector: ".vHW8K", text: "응답이 기록되었습니다" },
    },
  },
};

// 로그인해야 열리고 사진을 첨부해야 하는 네이버 폼. 당첨각은 아는 칸만 채우고 멈춘다(채우고 멈추기).
const naverReceived = [];
const naverQuestion = (title, body) =>
  `<div role="group" aria-label="답변 필수 ${title}" class="nsv_survey_item nsv_survey_question"><strong>${title}</strong>${body}</div>`;
const naverPage = () => `<!doctype html><meta charset="utf-8"><title>네이버 폼</title>
<form class="nsv_survey_reply" method="post" enctype="multipart/form-data">
  <h3>한국환경공단 미션 퀴즈 이벤트</h3>
  ${naverQuestion("1. 공단 미션의 뜻은?", ["① 환경을 지키는 것", "② 깨끗한 환경을 미래 세대까지 이어가는 것"].map((text, i) =>
    `<input id="q1-${i}" type="checkbox" name="q1" value="${i}"><label for="q1-${i}">${text}</label>`).join(""))}
  ${naverQuestion("2. 이름을 알려주세요.", `<textarea name="q2"></textarea>`)}
  ${naverQuestion("3. 인증샷을 올려 주세요.", `<input type="file" name="q3">`)}
  ${naverQuestion("4. 개인정보 수집 및 이용 동의", `<input id="agree" type="checkbox" name="agree" value="Y"><label for="agree" class="nsv_survey_question_personal_info_label">동의합니다</label>`)}
  ${naverQuestion("5. 이벤트 소식 받기(선택)", ["동의함", "동의 안 함"].map((text, i) =>
    `<input id="q5-${i}" type="radio" name="q5" value="${i}"><label for="q5-${i}">${text}</label>`).join(""))}
  <button type="submit">제출</button>
</form>`;
function naverRoute(route) {
  const request = route.request();
  const html = (body) => route.fulfill({ contentType: "text/html; charset=utf-8", body });
  if (request.url().includes("/naver/login")) {
    return html(`<!doctype html><meta charset="utf-8"><button id="login" onclick="document.cookie='nid=1; path=/'; location.href='/naver/form'">로그인</button>`);
  }
  if (!(request.headers().cookie ?? "").includes("nid=1")) {
    return route.fulfill({ status: 302, headers: { location: "https://www.seocho.go.kr/naver/login" } });
  }
  if (request.method() === "POST") {
    naverReceived.push(request.postData() ?? "");
    return html(`<!doctype html><meta charset="utf-8"><p>응답이 제출되었습니다.</p>`);
  }
  return html(naverPage());
}
const naverEvent = {
  id: "test-naver", title: "가짜 네이버 폼 퀴즈", host: "시험", url: "https://www.seocho.go.kr/naver-info", prize: "", deadline: "2099-12-31",
  announceDate: "", method: "quiz", fields: ["name"], tasks: [], note: "", verifiedAt: "2026-12-18",
  auto: {
    questions: [],
    consents: [
      { label: "정답을 ②로 골라 응모해요", detail: "" },
      { label: "개인정보 수집·이용에 동의해요", detail: "이름" },
      { label: "이벤트 소식 받기에 동의해요", detail: "폼의 5번에 '동의함'으로 답해요.", optional: true },
    ],
    recipe: {
      url: "https://www.seocho.go.kr/naver/form",
      stopBeforeSubmit: true,
      form: "form.nsv_survey_reply",
      expect: [{ selector: "form.nsv_survey_reply", text: "미션 퀴즈" }],
      fields: [
        { question: "공단 미션의 뜻", value: "text:② 깨끗한 환경을 미래 세대까지 이어가는 것" },
        { question: "이름을 알려", value: "profile.name" },
        // 로그인해야 보이는 폼은 미리 볼 수 없어, 없는 질문이 적혀 있어도 건너뛰고 사용자에게 맡긴다.
        { question: "연락처를 알려", value: "profile.phone" },
        // 선택 동의: 체크했을 때만 '동의함'을 고른다.
        { question: "이벤트 소식 받기", value: "consent.2:동의함" },
      ],
      checks: [{ selector: "label", text: "동의합니다" }],
    },
  },
};

// 사이트의 기능은 앱 안에서만 보인다. 앱처럼 User-Agent에 DangcheomgakApp을 덧붙인다.
const APP_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 DangcheomgakApp/0.8.4";
const context = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), "dangcheomgak-apply-")), {
  channel: "chrome",
  viewport: { width: 1100, height: 900 },
  userAgent: APP_UA,
  ignoreDefaultArgs: ["--disable-extensions"],
  args: ["--enable-unsafe-extension-debugging", "--host-resolver-rules=MAP *.seocho.go.kr ~NOTFOUND"],
});
try {
  // 서초구 새해 소원(12/20 마감)과 같은 실제 이벤트를 쓰므로, 마감이 지나 목록에서 숨지 않도록 마감 전 날짜에서 시작한다(시간은 흐른다: 기록 시각으로 최신을 고르므로).
  await context.clock.setSystemTime(new Date("2026-12-15T12:00:00+09:00"));
  await context.route("https://www.seocho.go.kr/**", (route) => {
    const request = route.request();
    if (request.url().includes("/ox-quiz")) return oxRoute(route);
    if (request.url().includes("/gform/")) return gformRoute(route);
    if (request.url().includes("/naver/")) return naverRoute(route);
    if (request.method() === "POST") received.push(Object.fromEntries(new URLSearchParams(request.postData())));
    const body = request.method() === "POST" ? "<!doctype html><meta charset=utf-8><h1>접수됐습니다</h1>" : formPage();
    return route.fulfill({ contentType: "text/html; charset=utf-8", body });
  });
  const cdp = await context.browser().newBrowserCDPSession();
  const { id: extensionId } = await cdp.send("Extensions.loadUnpacked", { path: resolve(process.env.EXTENSION_DIR ?? "extension") });

  const page = await context.newPage();
  await page.goto(`${SITE}/profile`);
  await page.getByLabel("이름").fill("김테스트");
  await page.getByLabel("휴대폰 번호").pressSequentially("01012345678");
  await page.getByRole("button", { name: "+ 다른 번호 추가" }).click();
  await page.getByLabel("다른 번호 1").pressSequentially("0109999");
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByText("다른 번호도 010으로 시작하는").waitFor();
  await page.getByLabel("다른 번호 1").fill("010-9999-8888");
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByText("저장했어요.").waitFor();

  /** 확인 화면을 열고 내용을 채운다. 동의는 사용자가 직접 체크해야 한다. */
  async function openConfirm() {
    await page.goto(SITE);
    await page.bringToFront();
    await page.locator("a[href=\"/events/seocho-2026-12-wish\"]").click();
    await page.waitForURL(/\/events\//);
    const opening = context.waitForEvent("page");
    await page.getByRole("button", { name: "자동 응모하기" }).click();
    const confirm = await opening;
    await confirm.getByLabel("2027년 새해 소원").fill("가족 모두 건강하게 해 주세요");
    await confirm.getByLabel("거주지").fill("예제1동");
    return confirm;
  }
  const submit = async (confirm) => {
    for (const box of await confirm.getByRole("checkbox").all()) await box.check();
    const opening = context.waitForEvent("page");
    await confirm.getByRole("button", { name: "동의하고 응모하기" }).click();
    return opening;
  };
  /** 결과 확인 막대는 이벤트 페이지가 조작할 수 없게 닫혀 있어 DevTools 프로토콜로 찾는다. */
  async function answer(eventPage, className) {
    const session = await context.newCDPSession(eventPage);
    await session.send("DOM.enable");
    for (let i = 0; i < 100; i += 1) {
      const { nodes } = await session.send("DOM.getFlattenedDocument", { depth: -1, pierce: true });
      const button = nodes.find((n) => n.nodeName === "BUTTON" && n.attributes?.includes(className));
      if (button) {
        if (shots) await eventPage.screenshot({ path: join(shots, "apply-result.png") });
        const { model } = await session.send("DOM.getBoxModel", { nodeId: button.nodeId });
        return eventPage.mouse.click((model.content[0] + model.content[4]) / 2, (model.content[1] + model.content[5]) / 2);
      }
      await new Promise((done) => setTimeout(done, 100));
    }
    assert.fail("결과 확인 막대가 나타나지 않았습니다.");
  }

  // 동의하지 않으면 시작되지 않는다.
  let confirm = await openConfirm();
  if (shots) await confirm.screenshot({ path: join(shots, "apply-confirm.png"), fullPage: true });
  const before = context.pages().length;
  await confirm.getByRole("button", { name: "동의하고 응모하기" }).click();
  await confirm.waitForTimeout(500);
  assert.equal(context.pages().length, before);
  console.log("동의 없이는 시작되지 않음 확인");

  // 폼에 모르는 질문이 생기면 제출하지 않는다.
  extraField = '<input type="text" name="PQ99999999">';
  let eventPage = await submit(confirm);
  await confirm.getByText("처음 보는 질문이 생겼어요. 제출하지 않았어요.").waitFor();
  assert.equal(received.length, 0);
  extraField = "";
  await eventPage.close();
  await confirm.close();
  console.log("바뀐 폼에서는 멈춤 확인");

  // 접수되지 않았다고 답하면 기록하지 않는다.
  confirm = await openConfirm();
  eventPage = await submit(confirm);
  await answer(eventPage, "no");
  await confirm.getByText("응모 완료로 기록하지 않았어요").waitFor();
  await page.goto(SITE);
  await page.getByRole("button", { name: "응모 완료 0" }).waitFor();
  await confirm.close();
  console.log("접수 실패 시 기록하지 않음 확인");

  // 다시 열면 중복 응모를 경고하고, 접수되면 응모함에 기록한다.
  confirm = await openConfirm();
  await confirm.getByText("이미 한 번 제출한 이벤트예요").waitFor();
  eventPage = await submit(confirm);
  await answer(eventPage, "yes");
  await confirm.getByText(/^✅ 응모 완료! .*응모 완료 탭에 기록했어요\.$/).waitFor();
  await page.goto(SITE);
  await page.getByRole("button", { name: "응모 완료 1" }).waitFor();
  assert.equal(received.length, 2);
  assert.deepEqual(received[1], {
    plIdx: "PL00000250", puHp1: "010", puHp2: "1234", puHp3: "5678", PQ00001724: "가족 모두 건강하게 해 주세요",
    PQ00001726: "김테스트", PQ00001727: "예제1동", PQ00001728: "1", agreeChk: "Y",
  });
  console.log("입력, 제출, 응모함 기록 확인");

  // <form> 없는 폼: 정해 둔 확인 창만 대신 누르고, 같은 페이지의 접수 안내를 보고 기록한다.
  await context.route(`${SITE}/events.json`, async (route) => {
    const events = await (await route.fetch()).json();
    return route.fulfill({ json: [...events, oxEvent, gformEvent, naverEvent] });
  });
  const oxConfirm = await context.newPage();
  await oxConfirm.goto(`chrome-extension://${extensionId}/apply.html#test-ox`);
  await oxConfirm.getByText("가짜 OX 퀴즈").waitFor();
  const oxOpening = context.waitForEvent("page");
  for (const box of await oxConfirm.getByRole("checkbox").all()) await box.check();
  await oxConfirm.getByRole("button", { name: "동의하고 응모하기" }).click();
  await oxOpening;
  await oxConfirm.getByText(/^✅ 응모 완료! .*응모 완료 탭에 기록했어요\.$/).waitFor({ timeout: 45_000 });
  assert.deepEqual(oxReceived, [{ name: "김테스트", phone: "01012345678", answer: "O", word: "시민" }]);
  console.log("폼 없는 페이지, 확인 창, 같은 페이지 접수 안내 확인");

  // 함께 응모할 사람: 본인 동의를 확인해야 저장된다.
  await page.goto(`${SITE}/profile`);
  await page.getByRole("button", { name: "+ 함께 응모할 사람" }).click();
  await page.getByLabel("어떤 사이인가요?").fill("엄마");
  await page.getByLabel("이름").fill("박엄마");
  await page.getByLabel("휴대폰 번호").fill("010-5555-6666");
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByText("본인이 동의한 사람의 정보만 저장할 수 있어요.").waitFor();
  await page.getByLabel("이 사람이 자기 정보로 이벤트에 응모하는 데 동의했어요.").check();
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByText("저장했어요.").waitFor();
  await page.getByRole("button", { name: "엄마 (박엄마)" }).waitFor();
  await page.getByRole("button", { name: "나 (김테스트)" }).click();
  assert.equal(await page.getByLabel("이름").inputValue(), "김테스트");

  // 여러 화면 폼: 고른 답에 따라 끼어드는 화면까지 채우고, 다음 페이지의 접수 안내를 보고 기록한다.
  const gformConfirm = await context.newPage();
  await gformConfirm.goto(`chrome-extension://${extensionId}/apply.html#test-gform`);
  await gformConfirm.getByText("가짜 구글 폼 설문").waitFor();
  // 보기 무작위로 고르기: 보기가 있는 질문마다 하나씩 골라진다. 그 뒤에 사용자가 바꿀 수 있다.
  await gformConfirm.getByRole("button", { name: "🎲 보기 무작위로 고르기" }).click();
  for (const name of ["gender", "aware"]) {
    assert.equal(await gformConfirm.locator(`input[name=${name}]:checked`).count(), 1);
  }
  await gformConfirm.getByText("보기를 무작위로 골랐어요").waitFor();
  // 보기가 같은 질문들(안성시 뉴스 3개 고르기)은 서로 다른 보기를 고른다.
  const anseong = await context.newPage();
  await anseong.goto(`chrome-extension://${extensionId}/apply.html#anseong-2026-top10-news-vote`);
  await anseong.getByRole("button", { name: "🎲 보기 무작위로 고르기" }).click();
  for (let round = 0; round < 5; round += 1) {
    await anseong.getByRole("button", { name: "🎲 보기 무작위로 고르기" }).click();
    const picks = await anseong.evaluate(() => ["pick1", "pick2", "pick3"].map((name) => document.querySelector(`input[name=${name}]:checked`)?.value));
    assert.equal(new Set(picks.filter(Boolean)).size, 3);
  }
  await anseong.close();
  await gformConfirm.getByLabel("여성", { exact: true }).check();
  await gformConfirm.getByLabel("예", { exact: true }).check();
  // 번호가 여럿이면 이번에 쓸 번호를 고른다.
  await gformConfirm.getByLabel("010-9999-8888").check();
  const gformOpening = context.waitForEvent("page");
  for (const box of await gformConfirm.getByRole("checkbox").all()) await box.check();
  await gformConfirm.getByRole("button", { name: "동의하고 응모하기" }).click();
  await gformOpening;
  // 나로 응모한 뒤, 바로 엄마로도 응모한다. 답과 동의는 사람마다 다시 채운다.
  await gformConfirm.getByText("✅ 응모 완료! 나 (김테스트)(으)로 응모했고").waitFor({ timeout: 30_000 });
  // 결과는 맨 위로 올라와 보인다.
  await gformConfirm.waitForFunction(() => scrollY === 0);
  assert.equal(await gformConfirm.getByLabel(/엄마 \(박엄마\)/).isChecked(), true);
  await gformConfirm.getByLabel("여성", { exact: true }).check();
  await gformConfirm.getByLabel("아니오", { exact: true }).check();
  const momOpening = context.waitForEvent("page");
  for (const box of await gformConfirm.getByRole("checkbox").all()) await box.check();
  await gformConfirm.getByRole("button", { name: "동의하고 응모하기" }).click();
  await momOpening;
  await gformConfirm.getByText("✅ 응모 완료! 엄마 (박엄마)(으)로 응모했고 응모 완료 탭에 기록했어요.", { exact: true }).waitFor({ timeout: 30_000 });
  assert.equal(gformReceived[1]["entry.444"], "01055556666");
  assert.equal(gformReceived[1]["entry.222"], "아니오");
  assert.equal("entry.333" in gformReceived[1], false);
  // 사이트에는 사람까지 담은 키로 기록된다(이름은 담지 않는다).
  const momId = await page.evaluate(() => JSON.parse(localStorage.getItem("dangcheomgak.companions"))[0].id);
  await page.waitForFunction(
    (keys) => keys.every((key) => JSON.parse(localStorage.getItem("dangcheomgak.records") || "{}")[key]?.status === "applied"),
    ["test-gform", `test-gform:${momId}`],
  );
  // 메인에서 사람을 바꾸면 그 사람 기준으로 보이고, 상세 화면의 자동 응모는 그 사람을 미리 골라 둔다.
  await page.goto(SITE);
  await page.getByRole("button", { name: /^엄마/ }).click();
  await page.getByRole("button", { name: "응모 완료 0" }).waitFor();
  await page.locator("a[href=\"/events/seocho-2026-12-wish\"]").click();
  await page.getByRole("button", { name: /^나.*응모함/ }).waitFor();
  const momConfirmOpening = context.waitForEvent("page");
  await page.getByRole("button", { name: "자동 응모하기" }).click();
  const momConfirm = await momConfirmOpening;
  await momConfirm.getByLabel(/엄마 \(박엄마\)/).waitFor();
  assert.equal(await momConfirm.getByLabel(/엄마 \(박엄마\)/).isChecked(), true);
  await momConfirm.close();
  await page.getByRole("button", { name: /^나/ }).click();
  gformReceived.splice(1);
  assert.deepEqual(gformReceived, [{
    "entry.111": "여성", "entry.222": "예", "entry.333": "", "entry.444": "01099998888",
    "entry.555": "동의합니다", "entry.666": "",
  }]);
  // 로그인해야 하는 구글 폼은 칸이 잠겨 있다. 채우지 않고 멈춘다.
  const locked = await context.newPage();
  await locked.goto("https://www.seocho.go.kr/gform/viewform");
  await locked.evaluate(() => {
    document.querySelectorAll("[role=radio]").forEach((el) => el.setAttribute("aria-disabled", "true"));
    document.body.insertAdjacentHTML("afterbegin", "<p>이 설문지를 작성하려면 로그인해야 합니다.</p>");
  });
  await locked.addScriptTag({ path: resolve("extension/recipe-runner.js") });
  const lockedResult = await locked.evaluate((recipe) => DangcheomgakRecipe.fill(recipe, {}, 0), gformEvent.auto.recipe);
  assert.deepEqual(lockedResult, { filled: false, problem: "로그인이 필요한 폼이에요." });
  await locked.evaluate(() => document.querySelector("p").remove());
  const lockedOnly = await locked.evaluate((recipe) => DangcheomgakRecipe.fill(recipe, { "answer.gender": "여성", "answer.aware": "예" }, 0), gformEvent.auto.recipe);
  assert.deepEqual(lockedOnly, { filled: false, problem: "입력할 수 없게 잠긴 칸이 있어요." });
  // 제출을 거절하는 안내가 보이면 접수 안내를 더 기다리지 않는다. 숨은 글자는 보지 않는다.
  // 네이버 폼의 INVALID_PARAM 알림 창처럼 '확인'을 누르면 닫히는 창이다.
  await locked.evaluate(() =>
    document.body.insertAdjacentHTML(
      "beforeend",
      "<div id='reject' hidden><p>설문 상태가 변경되어 답변 제출에 실패하였습니다.<br>다시 확인 후 제출해주세요.</p><button type='button' onclick='this.parentElement.remove()'>확인</button></div>",
    ),
  );
  const doneRecipe = { done: { selector: "body", text: "답변이 제출되었습니다" } };
  const notRejected = { done: false, rejected: false, rejectedText: "", retriable: false };
  assert.deepEqual(await locked.evaluate((recipe) => DangcheomgakRecipe.isDone(recipe), doneRecipe), notRejected);
  await locked.evaluate(() => (document.getElementById("reject").hidden = false));
  assert.deepEqual(await locked.evaluate((recipe) => DangcheomgakRecipe.isDone(recipe), doneRecipe), {
    done: false, rejected: true, rejectedText: "설문 상태가 변경되어 답변 제출에 실패하였습니다.", retriable: true,
  });
  // 다시 낼 수 있는 거절이면 알림 창의 '확인'을 눌러 닫는다.
  assert.deepEqual(await locked.evaluate(() => DangcheomgakRecipe.dismissRejected()), { dismissed: true });
  await locked.waitForFunction(() => !document.getElementById("reject"));
  assert.deepEqual(await locked.evaluate((recipe) => DangcheomgakRecipe.isDone(recipe), doneRecipe), notRejected);
  // 그 밖의 거절(다시 낼 수 없는 화면)은 다시 내지 않는다.
  await locked.evaluate(() => document.body.insertAdjacentHTML("beforeend", "<p id='reject2'>설문의 상태가 변경되어 응답 제출에 실패하였습니다.</p>"));
  const other = await locked.evaluate((recipe) => DangcheomgakRecipe.isDone(recipe), doneRecipe);
  assert.deepEqual([other.rejected, other.retriable], [true, false]);
  assert.deepEqual(await locked.evaluate(() => DangcheomgakRecipe.dismissRejected()), { dismissed: false });
  await locked.close();
  console.log("로그인이 필요한 폼과 잠긴 칸에서는 멈춤, 제출 거절 안내 알아보기, 다시 낼 수 있는 거절 창 닫기 확인");

  // 채우고 멈추기: 로그인 화면을 거쳐 폼이 보이면 아는 칸만 채우고, 제출은 하지 않는다.
  const naverConfirm = await context.newPage();
  await naverConfirm.goto(`chrome-extension://${extensionId}/apply.html#test-naver`);
  await naverConfirm.getByText("가짜 네이버 폼 퀴즈").waitFor();
  await naverConfirm.getByText("남은 칸을 채우고 직접 제출해 주세요").waitFor();
  // 모두 동의: 한 번에 모두 체크되고, 하나를 풀면 모두 동의도 풀린다.
  await naverConfirm.getByLabel("모두 동의해요").check();
  assert.equal(await naverConfirm.locator("#consents input:not(:checked)").count(), 0);
  await naverConfirm.getByLabel("정답을 ②로 골라 응모해요").uncheck();
  assert.equal(await naverConfirm.getByLabel("모두 동의해요").isChecked(), false);
  await naverConfirm.getByLabel("정답을 ②로 골라 응모해요").check();
  assert.equal(await naverConfirm.getByLabel("모두 동의해요").isChecked(), true);
  // 필수와 선택이 표시되고, 선택 동의는 풀어도 응모할 수 있다.
  await naverConfirm.getByText("개인정보 수집·이용에 동의해요 (필수)").waitFor();
  await naverConfirm.getByLabel("이벤트 소식 받기에 동의해요 (선택)").uncheck();
  assert.equal(await naverConfirm.getByLabel("모두 동의해요").isChecked(), false);
  const naverOpening = context.waitForEvent("page");
  await naverConfirm.getByRole("button", { name: "동의하고 채우기" }).click();
  const naverPageTab = await naverOpening;
  await naverPageTab.getByRole("button", { name: "로그인" }).click({ timeout: 20_000 });
  await naverPageTab.waitForFunction(() => document.querySelector("textarea[name=q2]")?.value === "김테스트", null, { timeout: 20_000 });
  assert.equal(await naverPageTab.locator("#q1-1").isChecked(), true);
  assert.equal(await naverPageTab.locator("#q1-0").isChecked(), false);
  assert.equal(await naverPageTab.locator("#agree").isChecked(), true);
  // 선택 동의를 하지 않아 5번은 비워 둔다. 체크했다면 '동의함'을 고른다.
  assert.equal(await naverPageTab.locator("input[name=q5]:checked").count(), 0);
  await naverPageTab.addScriptTag({ path: resolve("extension/recipe-runner.js") });
  await naverPageTab.evaluate(
    (recipe) => DangcheomgakRecipe.fill(recipe, { "profile.name": "김테스트", "profile.phone": "01012345678", "consent.2": "1" }),
    naverEvent.auto.recipe,
  );
  assert.equal(await naverPageTab.locator("#q5-0").isChecked(), true);
  await naverPageTab.locator("#q5-0").evaluate((el) => (el.checked = false));
  // 당첨각은 제출하지 않는다. 사용자가 사진을 첨부하고 직접 제출한 뒤 알려 준다.
  await new Promise((done) => setTimeout(done, 1500));
  assert.equal(naverReceived.length, 0);
  await naverPageTab.locator("input[type=file]").setInputFiles({ name: "shot.png", mimeType: "image/png", buffer: Buffer.from("png") });
  await naverPageTab.getByRole("button", { name: "제출" }).click();
  await naverPageTab.getByText("응답이 제출되었습니다.").waitFor();
  assert.equal(naverReceived.length, 1);
  await answer(naverPageTab, "yes");
  // 함께 응모할 엄마가 있어, 나로 기록한 뒤 엄마 차례를 안내한다.
  await naverConfirm.getByText("✅ 응모 완료! 나 (김테스트)(으)로 응모했고").waitFor({ timeout: 20_000 });
  console.log("채우고 멈추기: 로그인 뒤 아는 칸만 채우고, 직접 제출한 뒤 기록 확인");
  console.log("여러 화면, 끼어드는 화면, 구글 폼식 선택지, 다음 페이지 접수 안내, 다른 번호, 함께 응모할 사람으로 이어서 응모 확인");
  console.log("사람별 응모 기록, 메인 사람 전환, 상세에서 고른 사람으로 자동 응모 확인");
  console.log("자동 응모 흐름 통과");
} finally {
  await context.close();
}
