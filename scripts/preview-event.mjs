// 이벤트 점검: 새 이벤트를 DB에 올리기 전에 에뮬레이터의 실제 앱(디버그 빌드)에서 자동 응모를 제출 직전까지 돌려 본다.
//   npm run events:preview -- <이벤트 id> [<이벤트 id> ...]
// - events.ts를 읽는 개발 서버를 따로 띄운다(DB 없이). 그래서 아직 올리지 않은 이벤트도 점검할 수 있다.
// - 앱은 폼을 끝까지 채우고 제출 버튼이 있는지만 본다. 제출은 하지 않는다(시험용 이름 '홍길동'은 폼에 남기만 한다).
// - 디버그 앱도 배포 앱처럼 http 페이지를 막는다(개발 서버만 허용). 그래서 http 주소로 넘어가는 이벤트를 여기서 찾는다.
// - 제출한 뒤에야 나오는 문제(접수 뒤 다른 주소로 보내기 등)는 제출하지 않으니 찾지 못한다.
// 결과 화면은 PREVIEW_SHOTS(기본: 운영체제 임시 폴더/dangcheomgak-preview)에 이벤트 id.png로 남긴다.
import { spawn, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ids = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));
if (ids.length === 0) {
  console.error("점검할 이벤트 id를 적어 주세요. 예: npm run events:preview -- biowebzine-18-emoji-quiz");
  process.exit(1);
}

const ROOT = resolve(import.meta.dirname, "..");
const SDK = process.env.ANDROID_HOME ?? join(homedir(), "Library/Android/sdk");
const ADB = join(SDK, "platform-tools/adb");
const EMULATOR = join(SDK, "emulator/emulator");
const AVD = process.env.PREVIEW_AVD ?? "Hyra1";
const EMULATOR_PORT = 5594;
const SERIAL = `emulator-${EMULATOR_PORT}`;
const PORT = 3240;
const PACKAGE = "com.dangcheomgak.app";
const SHOTS = process.env.PREVIEW_SHOTS ?? join(tmpdir(), "dangcheomgak-preview");
// 앱 빌드에는 Java 17 이상이 필요하다. 시스템 JAVA_HOME이 더 낮을 수 있어 Android Studio에 든 Java를 먼저 쓴다.
const STUDIO_JAVA = "/Applications/Android Studio.app/Contents/jbr/Contents/Home";
const JAVA_HOME = existsSync(STUDIO_JAVA) ? STUDIO_JAVA : process.env.JAVA_HOME;

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const adb = (...args) => execFileSync(ADB, ["-s", SERIAL, ...args], { encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"] });
const started = [];

function cleanUp() {
  for (const child of started.reverse()) {
    try { process.kill(-child.pid); } catch { child.kill(); }
  }
}
process.on("SIGINT", () => { cleanUp(); process.exit(130); });

async function waitFor(what, check, seconds) {
  for (let i = 0; i < seconds; i += 1) {
    if (await check().catch(() => false)) return;
    await sleep(1000);
  }
  throw new Error(`${what}을(를) 기다리다 멈췄어요(${seconds}초).`);
}

async function startSite() {
  const env = { ...process.env, DATABASE_URL: "", POSTGRES_URL: "" };
  const child = spawn("npx", ["next", "dev", "-p", String(PORT)], { cwd: ROOT, env, detached: true, stdio: "ignore" });
  started.push(child);
  await waitFor("개발 서버", async () => (await fetch(`http://localhost:${PORT}/events.json`)).ok, 180);
  const events = await (await fetch(`http://localhost:${PORT}/events.json`)).json();
  const missing = ids.filter((id) => !events.some((event) => event.id === id));
  if (missing.length) throw new Error(`events.ts에 없는 id예요: ${missing.join(", ")}`);
}

async function startEmulator() {
  const running = execFileSync(ADB, ["devices"], { encoding: "utf8" }).includes(`${SERIAL}\tdevice`);
  if (!running) {
    // -read-only: 같은 AVD를 쓰는 다른 작업과 겹치지 않고, 끝나면 아무것도 남기지 않는다.
    const child = spawn(EMULATOR, ["-avd", AVD, "-read-only", "-port", String(EMULATOR_PORT), "-no-window", "-no-audio", "-no-boot-anim", "-no-snapshot-save"], { detached: true, stdio: "ignore" });
    started.push(child);
  }
  await waitFor("에뮬레이터", async () => adb("shell", "getprop", "sys.boot_completed").trim() === "1", 240);
}

function installApp() {
  execFileSync("./gradlew", ["-q", "assembleSiteDebug", `-PsiteUrl=http://localhost:${PORT}`], {
    cwd: join(ROOT, "android-app"), env: { ...process.env, JAVA_HOME }, stdio: "inherit",
  });
  adb("install", "-r", "-t", join(ROOT, "android-app/app/build/outputs/apk/site/debug/app-site-debug.apk"));
  adb("reverse", `tcp:${PORT}`, `tcp:${PORT}`);
  // 알림 권한 창이 이벤트 화면을 가리지 않게 미리 허용해 둔다(읽기 전용 에뮬레이터라 끄면 사라진다).
  adb("shell", "pm", "grant", PACKAGE, "android.permission.POST_NOTIFICATIONS");
}

async function preview(id) {
  adb("shell", "am", "force-stop", PACKAGE);
  adb("logcat", "-c");
  adb("shell", "am", "start", "-n", `${PACKAGE}/.MainActivity`, "--es", "previewEvent", id);
  let result = null;
  const pageErrors = new Set();
  for (let i = 0; i < 240 && !result; i += 1) {
    await sleep(1000);
    const log = adb("logcat", "-d", "-v", "raw", "-s", "Dangcheomgak:*");
    for (const line of log.split("\n")) {
      if (line.startsWith("DANGCHEOMGAK_PREVIEW ")) result = JSON.parse(line.slice("DANGCHEOMGAK_PREVIEW ".length));
      else if (line.includes("이벤트 페이지를 열지 못했습니다")) pageErrors.add(line.trim());
    }
  }
  const shot = join(SHOTS, `${id}.png`);
  const png = execFileSync(ADB, ["-s", SERIAL, "exec-out", "screencap", "-p"], { maxBuffer: 64 << 20 });
  writeFileSync(shot, png);
  adb("shell", "am", "force-stop", PACKAGE);
  return { id, ...(result ?? { ok: false, message: "4분 안에 끝나지 않았어요." }), pageErrors: [...pageErrors], shot };
}

let failed = 0;
try {
  mkdirSync(SHOTS, { recursive: true });
  console.log("개발 서버와 에뮬레이터를 켜요…");
  await Promise.all([startSite(), startEmulator()]);
  console.log("디버그 앱을 만들어 설치해요…");
  installApp();
  for (const id of ids) {
    const result = await preview(id);
    if (!result.ok) failed += 1;
    console.log(`${result.ok ? "✅" : "❌"} ${id}: ${result.message}`);
    if (result.url) console.log(`   마지막 페이지: ${result.url}`);
    for (const error of result.pageErrors) console.log(`   ${error}`);
    console.log(`   화면: ${result.shot}`);
  }
} catch (error) {
  failed += 1;
  console.error(`점검을 하지 못했어요: ${error.message}`);
} finally {
  cleanUp();
}
process.exit(failed ? 1 : 0);
