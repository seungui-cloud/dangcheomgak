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

// 응모에 꼭 필요한 최소 버전. 이보다 낮은 앱은 응모를 막고 업데이트 화면을 보여 준다.
// 이벤트 폼이 바뀌어 예전 앱으로 응모하면 안 될 때만 version.json에서 직접 올린다. 배포할 때는 그대로 둔다.
const previous = JSON.parse(readFileSync("public/app/version.json", "utf8"));
const minVersionCode = Number(previous.minVersionCode ?? 0);
if (minVersionCode > versionCode) throw new Error(`최소 버전(${minVersionCode})이 올릴 앱(${versionCode})보다 높습니다.`);

const bytes = readFileSync(apk);
mkdirSync("public/app", { recursive: true });
copyFileSync(apk, "public/app/dangcheomgak.apk");
const release = {
  versionCode,
  versionName,
  url: "/app/dangcheomgak.apk",
  sha256: createHash("sha256").update(bytes).digest("hex"),
  minVersionCode,
  // 광고 1번에 주는 자동 응모 횟수(perView)와 안내 앞에 붙일 말(promo). version.json에서 바꾸면 앱 업데이트 없이 바뀌고, 배포할 때는 그대로 이어 쓴다.
  ads: previous.ads ?? { perView: 5, promo: "출시 기념으로" },
  // Play 판의 최신 버전(계정 화면이 Play 앱에 [업데이트]를 보여 줄 때 쓴다). Play 심사를 통과해 게시되면 version.json에서 직접 올린다.
  ...(previous.play ? { play: previous.play } : {}),
};
writeFileSync("public/app/version.json", `${JSON.stringify(release, null, 2)}\n`);
console.log(`앱 ${versionName} (${versionCode})을 public/app에 올렸습니다. ${bytes.length.toLocaleString()}바이트`);
