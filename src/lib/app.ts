/**
 * 앱 받기 버튼이 여는 Google Play 앱 화면.
 * 사이트 APK(/app/dangcheomgak.apk, /app/version.json)는 예전에 사이트에서 받은 앱이 스스로 업데이트하는 데만 쓰므로 지우지 않는다.
 * 사이트 APK와 Play 앱은 서명 키가 달라 서로 덮어 설치되지 않는다.
 */
export const PLAY_URL = "https://play.google.com/store/apps/details?id=com.dangcheomgak.app";

/** 사이트 공개 주소. sitemap·구조화 데이터의 절대 URL에 쓴다. */
export const SITE_URL = "https://dangcheomgak.vercel.app";

/** 출처로 보여 줄 도메인. www.는 뗀다. 주소가 잘못됐으면 빈 문자열. */
export function sourceHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
