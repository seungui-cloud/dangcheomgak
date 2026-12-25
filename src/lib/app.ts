/** 사이트에서 받는 안드로이드 앱. Play에 공개하면 Play 링크로 바꾼다. */
export const APK_URL = "/app/dangcheomgak.apk";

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
