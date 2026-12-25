import { NextResponse, type NextRequest } from "next/server";

/**
 * 응모·내 정보·연습 같은 기능은 앱 안에서만 쓴다. 이 화면들을 앱 밖 브라우저로 열면 앱 설치 페이지(/install)를 보여 준다.
 * 이벤트 목록(/)과 상세(/events/:id)는 앱 밖에서도 읽기전용으로 열어 검색·AI 크롤러가 색인하게 한다
 * (페이지가 User-Agent로 앱/비앱을 나눠 그린다. src/app/page.tsx, src/app/events/[id]/page.tsx).
 * 앱은 User-Agent에 DangcheomgakApp을 덧붙인다(MainActivity). 기능을 막는 보안 장치가 아니라 화면을 나누는 것뿐이다.
 */
export function proxy(request: NextRequest) {
  if ((request.headers.get("user-agent") ?? "").includes("DangcheomgakApp")) return NextResponse.next();
  return NextResponse.rewrite(new URL("/install", request.url));
}

export const config = {
  // 응모를 바로 하는 기능 화면만 앱 밖에서 설치 페이지로 돌린다. 목록·상세는 페이지가 알아서 읽기전용으로 그린다.
  matcher: ["/profile", "/practice"],
};
