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

const context = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), "dangcheomgak-apply-")), {
  channel: "chrome",
  viewport: { width: 1100, height: 900 },
  ignoreDefaultArgs: ["--disable-extensions"],
  args: ["--enable-unsafe-extension-debugging", "--host-resolver-rules=MAP *.seocho.go.kr ~NOTFOUND"],
});
try {
  await context.route("https://www.seocho.go.kr/**", (route) => {
    const request = route.request();
    if (request.method() === "POST") received.push(Object.fromEntries(new URLSearchParams(request.postData())));
    const body = request.method() === "POST" ? "<!doctype html><meta charset=utf-8><h1>접수됐습니다</h1>" : formPage();
    return route.fulfill({ contentType: "text/html; charset=utf-8", body });
  });
  const cdp = await context.browser().newBrowserCDPSession();
  await cdp.send("Extensions.loadUnpacked", { path: resolve(process.env.EXTENSION_DIR ?? "extension") });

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
  console.log("자동 응모 흐름 통과");
} finally {
  await context.close();
}
