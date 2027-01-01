// Google Play에 올릴 AAB를 만든다. 업로드 키는 ~/.dangcheomgak-keys/upload.jks, 비밀번호는 macOS 키체인 "dangcheomgak-upload"에 있다.
//   npm run build:play  →  android-app/app/build/outputs/bundle/playRelease/app-play-release.aab
// Play Console에서 내부 테스트 트랙의 새 버전으로 이 파일을 올린다. 올릴 때마다 versionCode가 이전보다 커야 한다.
// 심사를 통과해 게시되면 public/app/version.json의 play(versionCode·versionName)를 새 버전으로 올린다. 그래야 계정 화면이 Play 앱에 [업데이트]를 보여 준다.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

if (!existsSync(join(homedir(), ".dangcheomgak-keys/upload.jks"))) {
  throw new Error("업로드 키(~/.dangcheomgak-keys/upload.jks)가 없습니다. 설정 방법은 docs/play-store.md를 보세요.");
}
const studioJava = "/Applications/Android Studio.app/Contents/jbr/Contents/Home";
const env = {
  ...process.env,
  // Android 빌드 도구는 Java 17 이상이 필요하다. 컴퓨터 기본 Java가 더 낮을 수 있어 Android Studio의 Java를 먼저 쓴다.
  JAVA_HOME: existsSync(studioJava) ? studioJava : process.env.JAVA_HOME,
  ANDROID_HOME: process.env.ANDROID_HOME ?? join(homedir(), "Library/Android/sdk"),
};
// Android Studio가 받아 둔 Gradle을 쓰고, 없으면 저장소의 gradlew를 쓴다.
const dists = join(homedir(), ".gradle/wrapper/dists/gradle-8.14.3-all");
const downloaded = existsSync(dists)
  ? readdirSync(dists).map((hash) => join(dists, hash, "gradle-8.14.3/bin/gradle")).find(existsSync)
  : undefined;
const gradle = downloaded ?? resolve("android-app", "gradlew");
execFileSync(gradle, ["-q", "bundlePlayRelease", "lintPlayRelease"], { cwd: "android-app", env, stdio: "inherit" });
console.log("만들었습니다: android-app/app/build/outputs/bundle/playRelease/app-play-release.aab");
