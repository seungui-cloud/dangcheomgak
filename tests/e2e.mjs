// 서버를 켠 상태에서 실행한다. 화면을 저장하려면 SHOTS=/저장/폴더
// 배포된 사이트 검증: SITE_URL=https://배포주소 EXTENSION_DIR=압축을_푼_폴더 npm run test:e2e
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright-core";

const SITE = process.env.SITE_URL ?? "http://localhost:3210";
const extensionDir = resolve(process.env.EXTENSION_DIR ?? "extension");
const shots = process.env.SHOTS;
/** 확장 프로그램 팝업은 일반 탭이 아니라서 DevTools 프로토콜로 직접 연결한다. */
async function attachPopup(cdp) {
  let info;
  for (let i = 0; i < 50 && !info; i += 1) {
    const { targetInfos } = await cdp.send("Target.getTargets", { filter: [{}] });
    info = targetInfos.find((t) => t.type !== "tab" && t.url.endsWith("/popup.html"));
    if (!info) await new Promise((done) => setTimeout(done, 100));
  }
  assert.ok(info, "팝업이 열리지 않았습니다.");
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId: info.targetId, flatten: false });
  const waiting = new Map();
  cdp.on("Target.receivedMessageFromTarget", (event) => {
    const message = JSON.parse(event.message);
    waiting.get(message.id)?.(message);
  });
  let next = 0;
  const send = (method, params = {}) =>
    new Promise((done) => {
      next += 1;
      waiting.set(next, done);
      cdp.send("Target.sendMessageToTarget", { sessionId, message: JSON.stringify({ id: next, method, params }) });
    });
  const evaluate = async (expression) =>
    (await send("Runtime.evaluate", { expression, returnByValue: true })).result.result.value;
  return {
    evaluate,
    screenshot: async () => Buffer.from((await send("Page.captureScreenshot")).result.data, "base64"),
    async until(expression) {
      for (let i = 0; i < 50; i += 1) {
        if (await evaluate(expression)) return;
        await new Promise((done) => setTimeout(done, 100));
      }
      assert.fail(`팝업 상태: ${await evaluate("document.body.innerText")}`);
    },
  };
}

// 사이트의 기능은 앱 안에서만 보인다. 앱처럼 User-Agent에 DangcheomgakApp을 덧붙인다.
const APP_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 DangcheomgakApp/test";
const context = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), "dangcheomgak-e2e-")), {
  channel: "chrome",
  viewport: { width: 1100, height: 800 },
  userAgent: APP_UA,
  ignoreDefaultArgs: ["--disable-extensions"],
  args: ["--enable-unsafe-extension-debugging"],
});
try {
  // 서초구 새해 소원(12/20 마감) 같은 실제 이벤트를 쓰므로, 마감이 지나 목록에서 숨지 않도록 마감 전 날짜에서 시작한다(시간은 흐른다: 기록 시각으로 최신을 고르므로).
  await context.clock.setSystemTime(new Date("2026-12-15T12:00:00+09:00"));
  const page = await context.newPage();
  const problems = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(String(e)));
  const shot = async (name) => shots && page.screenshot({ path: join(shots, `${name}.png`), fullPage: true });

  const cdp = await context.browser().newBrowserCDPSession();
  const { id } = await cdp.send("Extensions.loadUnpacked", { path: extensionDir });
  console.log("확장 프로그램 로드:", id);

  await page.goto(SITE);
  await page.getByText("이름과 연락처를 한 번 저장하면").waitFor();
  await shot("1-home-first");

  // 목록의 카드를 누르면 상세 화면에서 응모 조건과 버튼을 본다.
  const card = async (title) => {
    await page.goto(SITE);
    await page.getByRole("link", { name: new RegExp(title) }).click();
    await page.waitForURL(/\/events\//);
    return page.locator("article.ticket");
  };
  await (await card("하반기호 초성 퀴즈")).getByText("필요한 정보").waitFor();

  await page.goto(`${SITE}/profile`);
  await shot("2-profile-empty");
  await page.getByLabel("이름").fill("김테스트");
  await page.getByLabel("휴대폰 번호").pressSequentially("010289");
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByText("번호를 끝까지 입력해 주세요").waitFor();
  await page.getByLabel("휴대폰 번호").fill("");
  await page.getByLabel("휴대폰 번호").pressSequentially("01012345678");
  assert.equal(await page.getByLabel("휴대폰 번호").inputValue(), "010-1234-5678");
  await page.getByLabel("생년월일").pressSequentially("19900307");
  assert.equal(await page.getByLabel("생년월일").inputValue(), "1990.03.07");
  await page.getByLabel("주소", { exact: true }).fill("서울시 시험구 예제로 1");
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByText("저장했어요.").waitFor();

  await (await card("새해 소원 보내기")).getByText("내 정보로 응모할 수 있어요").waitFor();
  await (await card("하반기호 초성 퀴즈")).getByText("정보가 더 필요해요: 이메일").waitFor();
  await shot("3-detail-missing");
  await page.getByRole("link", { name: "입력하기" }).click();
  await page.waitForURL(/profile#email/);
  await page.getByLabel("이메일").fill("tester@example.com");
  await page.getByText("여성", { exact: true }).click();
  await page.getByRole("button", { name: "주소 찾기" }).click();
  await page.frameLocator("iframe").frameLocator("iframe").getByText("검색").first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(1000);
  await shot("4-profile-filled");
  await page.getByRole("button", { name: "닫기" }).click();
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.getByText("저장했어요.").waitFor();
  await (await card("하반기호 초성 퀴즈")).getByText("내 정보로 응모할 수 있어요").waitFor();
  console.log("참여 가능 여부 표시 확인");

  // 앱 밖의 브라우저에는 앱 소개만 보이고, 개인정보처리방침·계정·공개 목록은 열린다.
  const web = async (path) => (await fetch(`${SITE}${path}`)).text();
  for (const path of ["/", "/events/nps-webzine-206-quiz", "/profile"]) {
    assert.ok((await web(path)).includes("play.google.com/store/apps/details?id=com.dangcheomgak.app"), `${path}에 Play 앱 받기 링크가 없어요`);
  }
  assert.ok((await web("/privacy")).includes("개인정보처리방침"));
  assert.ok((await web("/account")).includes("<title>계정 | 당첨각</title>"));
  assert.ok(Array.isArray(JSON.parse(await web("/events.json"))));
  await page.goto(`${SITE}/install`);
  await page.getByRole("heading", { name: "이벤트, 모아 보고 자동으로 응모해요" }).waitFor();
  await shot("5-install");
  console.log("웹은 앱 소개만, 앱은 기능 화면 확인");

  const helper = await context.newPage();
  await helper.goto(`chrome-extension://${id}/popup.html`);
  const synced = await helper.evaluate(() => chrome.storage.local.get("profile"));
  assert.equal(synced.profile.phone, "01012345678");
  console.log("내 정보 동기화 확인");
  await helper.close();

  await page.goto(`${SITE}/practice`);
  await page.bringToFront();
  const pageCdp = await cdp.send("Target.getTargets", { filter: [{ type: "tab" }] });
  const target = pageCdp.targetInfos.find((t) => t.url === `${SITE}/practice`);
  await cdp.send("Extensions.triggerAction", { id, targetId: target.targetId });
  const popup = await attachPopup(cdp);
  await popup.until(`!document.querySelector("#primary").hidden`);
  if (shots) writeFileSync(join(shots, "6-popup.png"), await popup.screenshot());
  console.log("팝업 안내:", await popup.evaluate("document.body.innerText"));
  await popup.evaluate(`document.querySelector("#primary").click()`);
  await popup.until(`document.querySelector("#title").textContent.includes("채웠어요")`);
  const form = await page.evaluate(() => Object.fromEntries(new FormData(document.querySelector("form"))));
  assert.deepEqual(form, {
    q1: "김테스트", p1: "010", p2: "1234", p3: "5678", q3: "tester@example.com",
    q4: "서울시 시험구 예제로 1", q5: "", q6: "",
  });
  console.log("팝업 버튼으로 연습 폼 채우기 확인 (추천인, 퀴즈, 동의는 비어 있음)");
  await shot("7-practice");

  await page.goto(SITE);
  const tickets = page.locator("main li a[href^='/events/']");
  await tickets.first().waitFor();
  const total = await tickets.count();
  assert.ok(total > 0, "진행 중인 이벤트가 없습니다.");
  await shot("8-home");
  await page.setViewportSize({ width: 375, height: 740 });
  await shot("9-home-mobile");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 0, `가로 넘침 ${overflow}px`);
  await page.goto(`${SITE}/profile`);
  await page.getByLabel("이름").waitFor();
  await shot("10-profile-mobile");
  await page.goto(SITE);
  await tickets.first().click();
  await page.getByRole("button", { name: "응모했어요" }).click();
  await page.getByRole("button", { name: "되돌리기" }).waitFor();
  await page.getByRole("link", { name: /이벤트 목록/ }).click();
  await page.getByRole("button", { name: "응모 완료 1" }).waitFor();
  assert.equal(await tickets.count(), total - 1);
  await page.reload();
  await page.getByRole("button", { name: "응모 완료 1" }).click();
  await tickets.first().click();
  await page.getByRole("button", { name: "되돌리기" }).click();
  await page.goto(SITE);
  await page.getByRole("button", { name: "응모 완료 0" }).waitFor();
  console.log(`이벤트 ${total}건 표시, 응모 기록 유지 확인`);

  const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
  const notified = await worker.evaluate(async () => {
    await checkEvents();
    const quiet = Object.keys(await chrome.notifications.getAll()).length;
    const { knownEvents } = await chrome.storage.local.get("knownEvents");
    await chrome.storage.local.set({ knownEvents: knownEvents.slice(1) });
    await checkEvents();
    const shown = Object.keys(await chrome.notifications.getAll());
    await chrome.notifications.clear("new-events");
    return { quiet, shown, alarm: (await chrome.alarms.get("check-events"))?.periodInMinutes };
  });
  assert.deepEqual(notified, { quiet: 0, shown: ["new-events"], alarm: 60 });
  console.log("새 이벤트 알림 확인");
  console.log("콘솔 문제:", JSON.stringify(problems));
  console.log("전체 흐름 통과");
} finally {
  await context.close();
}
