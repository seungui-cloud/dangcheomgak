// 안드로이드 앱 배포용 파일을 사이트에 올릴 준비를 한다. 앱은 /app/version.json을 보고 스스로 업데이트한다.
//   (android-app에서 assembleSiteRelease 후) npm run publish:app
// Play에 올리는 것은 이것이 아니라 bundlePlayRelease로 만든 AAB다(npm run build:play).
// 같은 서명 키로 만든 앱이어야 휴대폰이 업데이트를 받아들인다.
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const apk = "android-app/app/build/outputs/apk/site/release/app-site-release.apk";
const gradle = readFileSync("android-app/app/build.gradle.kts", "utf8");
const versionCode = Number(gradle.match(/versionCode = (\d+)/)?.[1]);
const versionName = gradle.match(/versionName = "([^"]+)"/)?.[1];
if (!versionCode || !versionName) throw new Error("build.gradle.kts에서 버전을 찾지 못했습니다.");

const bytes = readFileSync(apk);
mkdirSync("public/app", { recursive: true });
copyFileSync(apk, "public/app/dangcheomgak.apk");
const release = {
  versionCode,
  versionName,
  url: "/app/dangcheomgak.apk",
  sha256: createHash("sha256").update(bytes).digest("hex"),
};
writeFileSync("public/app/version.json", `${JSON.stringify(release, null, 2)}\n`);
console.log(`앱 ${versionName} (${versionCode})을 public/app에 올렸습니다. ${bytes.length.toLocaleString()}바이트`);
