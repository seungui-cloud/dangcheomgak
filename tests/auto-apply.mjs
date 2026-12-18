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
      .then(() => { document.getElementById("mDone").style.display = "block"; });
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
function oxRoute(route) {
  const request = route.request();
  if (request.method() === "POST") {
    oxReceived.push(Object.fromEntries(new URLSearchParams(request.postData())));
    return route.fulfill({ contentType: "application/json", body: "{}" });
  }
  return route.fulfill({ contentType: "text/html; charset=utf-8", body: oxPage });
}

const context = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), "dangcheomgak-apply-")), {
  channel: "chrome",
  viewport: { width: 1100, height: 900 },
  ignoreDefaultArgs: ["--disable-extensions"],
  args: ["--enable-unsafe-extension-debugging", "--host-resolver-rules=MAP *.seocho.go.kr ~NOTFOUND"],
});
try {
  await context.route("https://www.seocho.go.kr/**", (route) => {
    const request = route.request();
    if (request.url().includes("/ox-quiz")) return oxRoute(route);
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
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByText("저장했어요.").waitFor();

  /** 확인 화면을 열고 내용을 채운다. 동의는 사용자가 직접 체크해야 한다. */
  async function openConfirm() {
    await page.goto(SITE);
    await page.bringToFront();
    const opening = context.waitForEvent("page");
    await page.locator("li.ticket", { hasText: "서초구" }).getByRole("button", { name: "자동 응모하기" }).click();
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
  await confirm.getByText("응모함에는 기록하지 않았어요").waitFor();
  await page.goto(SITE);
  await page.getByRole("button", { name: "발표 기다리는 중 0" }).waitFor();
  await confirm.close();
  console.log("접수 실패 시 기록하지 않음 확인");

  // 다시 열면 중복 응모를 경고하고, 접수되면 응모함에 기록한다.
  confirm = await openConfirm();
  await confirm.getByText("이미 한 번 제출한 이벤트예요").waitFor();
  eventPage = await submit(confirm);
  await answer(eventPage, "yes");
  await confirm.getByText("응모함에 기록했어요.").waitFor();
  await page.goto(SITE);
  await page.getByRole("button", { name: "발표 기다리는 중 1" }).waitFor();
  assert.equal(received.length, 2);
  assert.deepEqual(received[1], {
    plIdx: "PL00000250", puHp1: "010", puHp2: "1234", puHp3: "5678", PQ00001724: "가족 모두 건강하게 해 주세요",
    PQ00001726: "김테스트", PQ00001727: "예제1동", PQ00001728: "1", agreeChk: "Y",
  });
  console.log("입력, 제출, 응모함 기록 확인");

  // <form> 없는 폼: 정해 둔 확인 창만 대신 누르고, 같은 페이지의 접수 안내를 보고 기록한다.
  await context.route(`${SITE}/events.json`, async (route) => {
    const events = await (await route.fetch()).json();
    return route.fulfill({ json: [...events, oxEvent] });
  });
  const oxConfirm = await context.newPage();
  await oxConfirm.goto(`chrome-extension://${extensionId}/apply.html#test-ox`);
  await oxConfirm.getByText("가짜 OX 퀴즈").waitFor();
  const oxOpening = context.waitForEvent("page");
  for (const box of await oxConfirm.getByRole("checkbox").all()) await box.check();
  await oxConfirm.getByRole("button", { name: "동의하고 응모하기" }).click();
  await oxOpening;
  await oxConfirm.getByText("응모함에 기록했어요.").waitFor({ timeout: 20_000 });
  assert.deepEqual(oxReceived, [{ name: "김테스트", phone: "01012345678", answer: "O", word: "시민" }]);
  console.log("폼 없는 페이지, 확인 창, 같은 페이지 접수 안내 확인");
  console.log("자동 응모 흐름 통과");
} finally {
  await context.close();
}
