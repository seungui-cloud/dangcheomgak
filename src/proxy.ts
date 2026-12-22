import { NextResponse, type NextRequest } from "next/server";

/**
 * 당첨각의 기능(이벤트 목록과 응모, 내 정보, 연습)은 앱 안에서만 쓴다.
 * 앱 밖의 브라우저로 들어오면 주소는 그대로 두고 앱 소개·설치 페이지(/install)를 보여 준다.
 * 개인정보처리방침(/privacy)과 계정(/account, 탈퇴)은 Play 등록에 쓰므로 웹에서도 열린다.
 * 앱은 User-Agent에 DangcheomgakApp을 덧붙인다(MainActivity). 기능을 막는 보안 장치가 아니라 화면을 나누는 것뿐이다.
 */
export function proxy(request: NextRequest) {
  if ((request.headers.get("user-agent") ?? "").includes("DangcheomgakApp")) return NextResponse.next();
  return NextResponse.rewrite(new URL("/install", request.url));
}

export const config = {
  // 앱 전용 화면만. API, events.json, /app(APK와 version.json), 정적 파일은 건드리지 않는다.
  matcher: ["/", "/events/:id+", "/profile", "/practice"],
};
