// 빌드한 뒤 실행: npm run build && npm run test:login
// 임시 DB와 가짜 카카오 서버로 로그인, 기록 동기화, 탈퇴를 검증한다. 실제 카카오에는 접속하지 않는다.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { chromium } from "playwright-core";

const SITE = "http://localhost:3211";
const KAKAO = "http://127.0.0.1:3212";
const APP_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 DangcheomgakApp/test";
const DATABASE_URL = "postgres://postgres:postgres@127.0.0.1:3213/postgres?sslmode=disable";

const db = await PGlite.create();
const dbServer = new PGLiteSocketServer({ db, port: 3213, host: "127.0.0.1", maxConnections: 10 });
await dbServer.start();

const kakao = { userId: 1001, deny: false, unlinked: [], authorize: null, tokenBody: null };
const kakaoServer = createServer(async (request, response) => {
  const url = new URL(request.url, KAKAO);
  const json = (body) => response.setHeader("content-type", "application/json").end(JSON.stringify(body));
  if (url.pathname === "/oauth/authorize") {
    kakao.authorize = Object.fromEntries(url.searchParams);
    const back = new URL(kakao.authorize.redirect_uri);
    back.searchParams.set("state", kakao.authorize.state);
    if (kakao.deny) back.searchParams.set("error", "access_denied");
    else back.searchParams.set("code", "test-code");
    return response.writeHead(302, { location: back.href }).end();
  }
  if (url.pathname === "/oauth/token") {
    let body = "";
    for await (const chunk of request) body += chunk;
    kakao.tokenBody = Object.fromEntries(new URLSearchParams(body));
    return json({ access_token: `token-${kakao.userId}` });
  }
  if (url.pathname === "/v1/user/access_token_info") {
    const token = request.headers.authorization?.replace("Bearer ", "");
    if (token === "expired") return response.writeHead(401).end("{}");
    return json({ id: kakao.userId, app_id: token === "other-app" ? 999 : 777 });
  }
  if (url.pathname === "/v1/user/unlink") {
    kakao.unlinked.push(request.headers.authorization);
    return json({ id: kakao.userId });
  }
  response.writeHead(404).end();
}).listen(3212, "127.0.0.1");

const env = {
  ...process.env, DATABASE_URL, KAKAO_CLIENT_ID: "test-id", KAKAO_CLIENT_SECRET: "test-secret",
  CONTACT_EMAIL: "contact@example.com", ADMIN_TOKEN: "test-admin-token-0123456789abcdef0123456789", KAKAO_APP_ID: "777", ADMIN_KAKAO_IDS: "4004, 5005", KAKAO_AUTH_ORIGIN: KAKAO, KAKAO_API_ORIGIN: KAKAO,
};
let site;
let browser;
try {
  const migrate = spawn("node", ["scripts/migrate.mjs"], { env, stdio: "inherit" });
  assert.equal(await new Promise((done) => migrate.on("close", done)), 0, "테이블 준비 실패");
  site = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", "3211"], { env, stdio: ["ignore", "ignore", "inherit"] });
  for (let i = 0; i < 50; i += 1) {
    if (await fetch(SITE).then((r) => r.ok, () => false)) break;
    await new Promise((done) => setTimeout(done, 200));
  }

  const count = async (table) => Number((await db.query(`select count(*) n from ${table}`)).rows[0].n);
  browser = await chromium.launch({ channel: "chrome" });
  // 서초구 새해 소원(12/20 마감) 같은 실제 이벤트를 쓰므로, 마감이 지나 목록에서 숨지 않도록 마감 전 날짜에서 시작한다.
  // 시간은 흐르고 모든 기기가 같은 시계를 쓴다: 동기화가 기록 시각으로 최신을 고르므로.
  const clockStart = Date.now();
  // 사이트의 기능은 앱 안에서만 보인다. 앱처럼 User-Agent에 DangcheomgakApp을 덧붙인다. 관리 화면은 PC 브라우저(web)로 연다.
  const open = async ({ web = false } = {}) => {
    const context = await browser.newContext(web ? {} : { userAgent: APP_UA });
    await context.clock.setSystemTime(Date.parse("2026-12-15T12:00:00+09:00") + (Date.now() - clockStart));
    // 처음 설치한 앱처럼 뜨는 사용 가이드 팝업은 이미 본 것으로 둔다.
    await context.addInitScript(() => localStorage.setItem("dangcheomgak.guide-seen", "1"));
    const page = await context.newPage();
    page.on("pageerror", (error) => assert.fail(String(error)));
    page.on("dialog", (dialog) => dialog.accept());
    return page;
  };
  const login = async (page) => {
    await page.goto(`${SITE}/account`);
    await page.getByRole("link", { name: "카카오 로그인" }).click();
    await page.getByRole("heading", { name: "카카오로 로그인했어요" }).waitFor();
  };
  const applied = (page, n) => page.getByRole("button", { name: `응모 완료 ${n}` }).waitFor();

  // 로그인 전 기록이 로그인하면 서버로 합쳐진다.
  const pc = await open();
  await pc.goto(SITE);
  await pc.locator("main li a[href^='/events/']").first().click();
  await pc.getByRole("button", { name: "응모했어요" }).click();
  await pc.goto(SITE);
  await applied(pc, 1);
  assert.equal(await count("records"), 0);
  await login(pc);
  if (process.env.SHOTS) await pc.screenshot({ path: `${process.env.SHOTS}/member.png` });
  assert.equal(kakao.authorize.scope, undefined);
  assert.equal(kakao.authorize.redirect_uri, `${SITE}/api/auth/callback/kakao`);
  assert.equal(kakao.tokenBody.client_secret, "test-secret");
  assert.equal(await count("records"), 1);
  console.log("로그인과 기존 기록 합치기 확인");

  // 다른 기기에서 같은 계정으로 이어 본다.
  const phone = await open();
  await login(phone);
  await phone.goto(SITE);
  await applied(phone, 1);
  const saved = phone.waitForResponse((r) => r.url().endsWith("/api/records") && r.request().postData().includes("todo"));
  await phone.getByRole("button", { name: /응모 완료/ }).click();
  await phone.locator("main li a[href^='/events/']").first().click();
  await phone.getByRole("button", { name: "되돌리기" }).click();
  await saved;
  await pc.goto(SITE);
  await applied(pc, 0);
  console.log("다른 기기와 동기화 확인");

  // 쿠키와 저장 내용: 개인정보와 토큰 원문이 없어야 한다.
  const cookie = (await pc.context().cookies()).find(({ name }) => name === "dc_session");
  assert.ok(cookie.httpOnly && cookie.sameSite === "Lax");
  const sessions = (await db.query("select token_hash from sessions")).rows;
  assert.ok(sessions.every(({ token_hash: hash }) => hash !== cookie.value && hash.length === 64));
  const columns = (await db.query("select column_name from information_schema.columns where table_schema = 'public'")).rows;
  assert.ok(!columns.some(({ column_name: name }) => /phone|email|address|birth|nick|access/.test(name)));

  // 다른 사이트에서 보낸 요청과 위조된 콜백을 거절한다.
  const headers = { cookie: `dc_session=${cookie.value}`, origin: "https://evil.example" };
  assert.equal((await fetch(`${SITE}/api/records`, { method: "PUT", headers, body: "{}" })).status, 403);
  assert.equal((await fetch(`${SITE}/api/account/delete`, { method: "POST", headers, redirect: "manual" })).status, 403);
  const forged = await fetch(`${SITE}/api/auth/callback/kakao?code=x&state=y`, { redirect: "manual" });
  assert.ok(forged.headers.get("location").endsWith("/account#failed"));
  const junk = await fetch(`${SITE}/api/records`, {
    method: "PUT", headers: { ...headers, origin: SITE },
    body: JSON.stringify({ records: {
      nope: { status: "won", at: 1 }, "seocho-2026-12-wish": { status: "hacked", at: 1 },
      // 함께 응모할 사람은 무작위 id로만 받는다. 이름 같은 값은 버린다.
      "seocho-2026-12-wish:엄마": { status: "applied", at: 1 },
      "seocho-2026-12-wish:0b5c4b8e-4a3d-4f7e-9a51-2f6a1c9d8e70": { status: "applied", at: 1 },
    } }),
  }).then((r) => r.json());
  assert.deepEqual(Object.keys(junk.records).sort(), [Object.keys(junk.records).find((key) => !key.includes(":")), "seocho-2026-12-wish:0b5c4b8e-4a3d-4f7e-9a51-2f6a1c9d8e70"].sort());
  console.log("위조 요청 차단과 저장 항목 확인");

  // 안드로이드 앱의 카카오톡 로그인: 우리 카카오 앱의 토큰만 받는다.
  const appLogin = (accessToken, origin = SITE) =>
    fetch(`${SITE}/api/auth/kakao/app`, {
      method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify({ accessToken }),
    });
  assert.equal((await appLogin("app-token", "https://evil.example")).status, 403);
  assert.equal((await appLogin("other-app")).status, 401);
  assert.equal((await appLogin("expired")).status, 401);
  assert.equal((await appLogin("")).status, 400);
  const usersBefore = await count("users");
  const appOk = await appLogin("app-token");
  assert.equal(appOk.status, 204);
  assert.match(appOk.headers.get("set-cookie"), /dc_session=.+HttpOnly/i);
  assert.equal(await count("users"), usersBefore, "같은 카카오 회원은 새로 가입되지 않아야 함");
  console.log("앱 카카오톡 로그인 확인");

  // 로그아웃하면 기기에서 지워지고, 다른 사람 기록과 섞이지 않는다.
  await phone.goto(`${SITE}/account`);
  await phone.getByRole("button", { name: "로그아웃" }).click();
  await phone.getByRole("link", { name: "카카오 로그인" }).waitFor();
  if (process.env.SHOTS) await phone.screenshot({ path: `${process.env.SHOTS}/guest.png` });
  kakao.userId = 2002;
  await login(phone);
  await phone.goto(SITE);
  await applied(phone, 0);
  assert.equal(await count("users"), 2);
  console.log("로그아웃과 계정 분리 확인");

  // 다른 카카오 계정으로는 탈퇴되지 않는다.
  await pc.goto(`${SITE}/account`);
  await pc.getByRole("button", { name: "탈퇴하고 기록 삭제" }).click();
  await pc.getByRole("button", { name: "탈퇴하기" }).click();
  await pc.getByText("다른 카카오 계정이라").waitFor();
  assert.equal(await count("users"), 2);
  kakao.userId = 1001;
  await pc.getByRole("button", { name: "탈퇴하고 기록 삭제" }).click();
  await pc.getByRole("button", { name: "탈퇴하기" }).click();
  await pc.getByText("탈퇴했어요.").waitFor();
  assert.deepEqual([await count("users"), await count("records"), await count("sessions")], [1, 0, 1]);
  assert.deepEqual(kakao.unlinked, ["Bearer token-1001"]);
  console.log("탈퇴와 연결 해제 확인");

  // 배포 없이 이벤트 올리기: 관리자 토큰, 형식 검사, 미리 보기, 반영과 캐시 갱신
  const { CATALOG } = await import("../src/data/events.ts");
  const publish = (events, { dryRun = false, token = env.ADMIN_TOKEN } = {}) =>
    fetch(`${SITE}/api/admin/events`, {
      method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ events, dryRun }),
    });
  const fresh = { ...structuredClone(CATALOG[0]), id: "test-new-event", title: "배포 없이 올린 테스트 이벤트", deadline: "2099-12-31" };
  const edited = { ...structuredClone(CATALOG[0]), prize: "수정한 경품 1명" };
  const listed = async () => (await (await fetch(`${SITE}/events.json`)).json()).map(({ id }) => id);
  assert.equal((await publish([fresh], { token: "wrong" })).status, 401);
  assert.equal((await publish([{ ...fresh, url: "javascript:alert(1)" }])).status, 400);
  const preview = await (await publish([fresh, edited, CATALOG[1]], { dryRun: true })).json();
  assert.deepEqual([preview.applied, preview.added.length, preview.updated[0].keys, preview.unchanged], [false, 1, ["prize"], 1]);
  assert.equal(await count("events"), 0);
  assert.ok(!(await listed()).includes("test-new-event"));
  const done = await (await publish([fresh, edited])).json();
  assert.equal(done.applied, true);
  assert.equal(await count("events"), 2);
  assert.ok((await listed()).includes("test-new-event"));
  await pc.goto(SITE);
  await pc.getByRole("heading", { name: "배포 없이 올린 테스트 이벤트" }).waitFor();
  await pc.getByText("수정한 경품 1명").waitFor();
  const script = spawn("node", ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/publish-events.mjs", "--site", SITE], { env, stdio: ["ignore", "pipe", "inherit"] });
  let printed = "";
  script.stdout.on("data", (chunk) => (printed += chunk));
  assert.equal(await new Promise((close) => script.on("close", close)), 0, "업로드 스크립트 실패");
  assert.match(printed, /변경 {2}.+\(seocho-2026-12-wish\): prize/);
  assert.match(printed, /아직 올리지 않았습니다/);
  assert.equal(await count("events"), 2);
  console.log("배포 없이 이벤트 올리기 확인");

  // 관리 화면: 관리자 카카오 계정만 쓰고, 미리 보기로 바뀌는 칸을 확인한 뒤 올린다. 고친 이벤트는 스크립트가 덮어쓰지 않는다.
  const guest = await open({ web: true });
  kakao.userId = 3003;
  await guest.goto(`${SITE}/admin`);
  await guest.getByRole("link", { name: "카카오 로그인" }).click();
  await guest.getByText("이 계정은 관리자가 아니에요").waitFor();
  await guest.getByText("3003", { exact: true }).waitFor();
  const guestCookie = (await guest.context().cookies()).find(({ name }) => name === "dc_session").value;
  assert.equal((await fetch(`${SITE}/api/admin/events`, { headers: { cookie: `dc_session=${guestCookie}` } })).status, 401);
  assert.equal(
    (await fetch(`${SITE}/api/admin/events`, {
      method: "POST", headers: { cookie: `dc_session=${guestCookie}`, origin: SITE, "content-type": "application/json" },
      body: JSON.stringify({ events: [fresh] }),
    })).status,
    401,
  );

  const admin = await open({ web: true });
  kakao.userId = 4004;
  await admin.goto(`${SITE}/admin`);
  await admin.getByRole("link", { name: "카카오 로그인" }).click();
  await admin.getByRole("button", { name: "+ 새 이벤트" }).waitFor();
  const adminCookie = (await admin.context().cookies()).find(({ name }) => name === "dc_session").value;
  // 다른 사이트에서 보낸 변경 요청은 관리자 쿠키가 있어도 거절한다.
  assert.equal(
    (await fetch(`${SITE}/api/admin/events`, {
      method: "POST", headers: { cookie: `dc_session=${adminCookie}`, origin: "https://evil.example", "content-type": "application/json" },
      body: JSON.stringify({ events: [fresh] }),
    })).status,
    401,
  );
  // 오른쪽에 띄울 페이지의 읽기용 사본: 관리자만, 공개 인터넷 주소만
  const copyUrl = (url, mode = "check") => `${SITE}/api/admin/page-copy?mode=${mode}&url=${encodeURIComponent(url)}`;
  assert.equal((await fetch(copyUrl("https://example.com"), { headers: { cookie: `dc_session=${guestCookie}` } })).status, 401);
  for (const url of [`${SITE}/`, "http://127.0.0.1:5432/", "http://10.0.0.1/", "http://169.254.169.254/latest/meta-data/", "file:///etc/passwd"]) {
    const response = await fetch(copyUrl(url), { headers: { cookie: `dc_session=${adminCookie}` } });
    assert.equal(response.status, 400, url);
    assert.match((await response.json()).error, /공개된 인터넷 주소만|http나 https 주소만/);
  }
  // 사본은 아무것도 실행되지 않는 sandbox로만 열린다.
  const copy = await fetch(copyUrl("http://127.0.0.1/", "copy"), { headers: { cookie: `dc_session=${adminCookie}` } });
  assert.match(copy.headers.get("content-security-policy"), /^sandbox;/);
  await admin.getByRole("searchbox", { name: "이벤트 찾기" }).fill(CATALOG[0].id);
  await admin.getByRole("button", { name: new RegExp(CATALOG[0].title) }).click();
  await admin.getByRole("button", { name: "미리 보기" }).click();
  await admin.getByText("올라가 있는 내용과 같아서 바꿀 게 없어요.").waitFor();
  await admin.getByLabel("경품", { exact: true }).fill("관리 화면에서 고친 경품");
  await admin.getByLabel("id", { exact: true }).isDisabled().then((disabled) => assert.ok(disabled, "있는 이벤트의 id는 못 바꿈"));
  await admin.getByRole("button", { name: "미리 보기" }).click();
  await admin.getByText("바뀌는 칸: prize").waitFor();
  assert.equal(await count("events where edited_in_admin"), 0);
  await admin.getByRole("button", { name: "올리기" }).click();
  await admin.getByText(`저장했어요: '${CATALOG[0].title}'. 사이트와 앱에 바로 반영돼요.`).waitFor();
  assert.deepEqual(
    (await db.query("select data->>'prize' prize from events where id = $1 and edited_in_admin", [CATALOG[0].id])).rows,
    [{ prize: "관리 화면에서 고친 경품" }],
  );
  await pc.goto(SITE);
  await pc.getByText("관리 화면에서 고친 경품").waitFor();
  if (process.env.SHOTS) await admin.screenshot({ path: `${process.env.SHOTS}/admin-list.png`, fullPage: true });

  // 복제해서 새 이벤트: 자동 응모 설명서를 네이버 폼 뼈대로 붙이고, 고칠 곳이 남으면 올리지 못한다.
  await admin.getByRole("button", { name: "복제해서 새로 만들기" }).first().click();
  await admin.getByLabel("id", { exact: true }).fill("admin-made-event");
  await admin.getByLabel("제목", { exact: true }).fill("관리 화면에서 만든 이벤트");
  await admin.getByLabel("마감일").fill("2099-12-31");
  if (await admin.getByRole("button", { name: "자동 응모 설명서 없애기" }).count()) await admin.getByRole("button", { name: "자동 응모 설명서 없애기" }).click();
  await admin.getByRole("button", { name: "네이버 폼으로 시작" }).click();
  await admin.getByRole("button", { name: "+ 칸 더하기" }).first().click();
  await admin.getByText("저장하기 전에 고칠 곳").waitFor();
  assert.ok(await admin.getByRole("button", { name: "미리 보기" }).isDisabled());
  await admin.getByLabel("질문 제목 (일부만 적어도 돼요)").fill("성함");
  await admin.getByRole("button", { name: "미리 보기" }).click();
  await admin.getByText("새 이벤트로 올라가요.").waitFor();
  if (process.env.SHOTS) await admin.screenshot({ path: `${process.env.SHOTS}/admin-editor.png`, fullPage: true });
  await admin.getByRole("button", { name: "올리기" }).click();
  await admin.getByText("저장했어요: '관리 화면에서 만든 이벤트'").waitFor();
  const made = (await db.query("select data from events where id = 'admin-made-event' and edited_in_admin")).rows[0]?.data;
  assert.deepEqual(made?.auto.recipe.fields, [{ question: "성함", value: "profile.name" }]);
  assert.ok((await listed()).includes("admin-made-event"));

  const rerun = spawn("node", ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/publish-events.mjs", "--site", SITE], { env, stdio: ["ignore", "pipe", "inherit"] });
  let reprinted = "";
  rerun.stdout.on("data", (chunk) => (reprinted += chunk));
  assert.equal(await new Promise((close) => rerun.on("close", close)), 0, "업로드 스크립트 실패");
  assert.match(reprinted, new RegExp(`건너뜀 {2}.+\\(${CATALOG[0].id}\\): 관리 화면에서 고친 이벤트`));
  assert.doesNotMatch(reprinted, new RegExp(`변경 {2}.+\\(${CATALOG[0].id}\\)`));
  const forced = await (await publish([CATALOG[0]], { dryRun: true })).json();
  assert.deepEqual([forced.updated.length, forced.skipped.length], [0, 1]);
  console.log("관리 화면 확인");
  await pc.goto(`${SITE}/account`);

  kakao.deny = true;
  await pc.getByRole("link", { name: "카카오 로그인" }).click();
  await pc.getByText("카카오 로그인을 취소했어요.").waitFor();
  console.log("로그인 전체 흐름 통과");
} finally {
  await browser?.close();
  site?.kill();
  kakaoServer.close();
  await dbServer.stop();
  await db.close();
}
process.exit(process.exitCode ?? 0);
