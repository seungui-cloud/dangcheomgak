"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { startSync, useAccount } from "@/lib/account";
import { APK_URL } from "@/lib/app";

const icon = (path: ReactNode) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="size-6"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {path}
  </svg>
);

const ICONS = {
  events: icon(
    <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 6v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-6Zm10-2v2m0 4v2m0 4v2" />,
  ),
  profile: icon(
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="2" />
      <path d="M6 16c.6-1.4 1.7-2 3-2s2.4.6 3 2m3-6h3m-3 3h2" />
    </>,
  ),
  account: icon(
    <>
      <circle cx="12" cy="9" r="3.5" />
      <path d="M5 20c1.2-3 3.8-4.5 7-4.5s5.8 1.5 7 4.5" />
    </>,
  ),
};

/**
 * 키보드가 올라와 화면이 줄면, 지금 쓰고 있는 칸을 화면 가운데로 옮긴다.
 * WebView는 화면이 줄어도 칸을 옮겨 주지 않을 때가 있다.
 */
function keepTypingFieldInView() {
  const onResize = () => {
    const field = document.activeElement;
    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
      requestAnimationFrame(() => field.scrollIntoView({ block: "center" }));
    }
  };
  window.addEventListener("resize", onResize);
  return () => window.removeEventListener("resize", onResize);
}

/** 목록 화면이 검색창을 띄우는 머리글 자리 */
export const HEADER_SEARCH_ID = "header-search";

type MenuItem = { href: string; label: string; icon: ReactNode };

export function SiteHeader() {
  const pathname = usePathname();
  const { status } = useAccount();
  useEffect(startSync, []);
  useEffect(keepTypingFieldInView, []);

  const account: MenuItem = { href: "/account", label: status === "member" ? "계정" : "로그인", icon: ICONS.account };
  const events: MenuItem = { href: "/", label: "이벤트", icon: ICONS.events };
  const profile: MenuItem = { href: "/profile", label: "내 정보", icon: ICONS.profile };
  // 메뉴는 앱 안에서만 보인다(.app-only). 웹은 앱 소개 페이지라 앱 받기 버튼만 있다.
  const menu = [events, profile, account];
  const isActive = (href: string) => pathname === href;

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-x-6 px-4">
          <Link href="/" className="text-lg font-extrabold tracking-tight">
            당첨각
          </Link>
          <nav aria-label="주 메뉴" className="app-only -mx-2 hidden h-full sm:flex">
            {menu.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={`flex items-center border-b-2 px-3 text-[15px] ${
                  isActive(href) ? "border-stamp font-bold" : "border-transparent text-sub hover:text-ink"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
          {/* 이벤트 목록이 검색창을 여기에 띄운다(EventBoard의 HeaderSearch). 다른 화면에서는 비어 있어 자리를 차지하지 않는다. */}
          <div id={HEADER_SEARCH_ID} className="flex min-w-0 flex-1 justify-end empty:hidden" />
          <a href={APK_URL} download className="web-only btn btn-primary ml-auto h-10 min-h-0 px-3.5 text-sm">
            앱 받기
          </a>
        </div>
      </header>

      <nav
        aria-label="하단 메뉴"
        className="app-only hide-while-typing fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
      >
        <ul className="grid grid-cols-3">
          {menu.map(({ href, label, icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-0.5 text-xs ${
                  isActive(href) ? "font-bold text-ink" : "text-sub"
                }`}
              >
                {icon}
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
