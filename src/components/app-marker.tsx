"use client";

import { useLayoutEffect } from "react";

const SCRIPT = `if(navigator.userAgent.indexOf("DangcheomgakApp")>=0)document.documentElement.setAttribute("data-app","")`;

/**
 * 당첨각 앱 안이면 <html data-app>을 붙인다. 화면을 그리기 전에 실행돼, 메뉴처럼 앱에서만 보이는 부분(.app-only)과
 * 웹에서만 보이는 부분(.web-only)이 깜빡이지 않는다. 앱은 User-Agent에 DangcheomgakApp을 덧붙인다.
 */
export function AppMarker() {
  // 개발 모드의 다시 그리기가 <html>의 속성을 지우므로 다시 붙인다. 배포판에서는 아무 일도 하지 않는다.
  useLayoutEffect(() => {
    if (navigator.userAgent.includes("DangcheomgakApp")) document.documentElement.setAttribute("data-app", "");
  }, []);
  // React가 브라우저에서 <script>를 다시 만들 때 경고하지 않게, 브라우저에서는 실행되지 않는 종류로 둔다.
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SCRIPT }}
    />
  );
}
