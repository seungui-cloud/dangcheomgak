"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { startSync, useAccount } from "@/lib/account";
import { useIsApp } from "@/lib/extension";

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
  install: icon(<path d="M12 4v10m0 0-4-4m4 4 4-4M5 19h14" />),
  account: icon(
    <>
      <circle cx="12" cy="9" r="3.5" />
      <path d="M5 20c1.2-3 3.8-4.5 7-4.5s5.8 1.5 7 4.5" />
    </>,
  ),
};

type MenuItem = { href: string; label: string; icon: ReactNode };

export function SiteHeader() {
  const pathname = usePathname();
  const { status } = useAccount();
  const isApp = useIsApp();
  useEffect(startSync, []);

  const account: MenuItem = { href: "/account", label: status === "member" ? "계정" : "로그인", icon: ICONS.account };
  const events: MenuItem = { href: "/", label: "이벤트", icon: ICONS.events };
  const profile: MenuItem = { href: "/profile", label: "내 정보", icon: ICONS.profile };
  // 확장 프로그램은 컴퓨터 Chrome에서만 쓰므로, 휴대폰 하단 메뉴와 앱에서는 보이지 않는다.
  const top = isApp ? [events, profile, account] : [events, profile, { href: "/install", label: "자동 입력", icon: ICONS.install }, account];
  const bottom = [events, profile, account];
  const isActive = (href: string) => pathname === href;

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-x-6 px-4">
          <Link href="/" className="text-lg font-extrabold tracking-tight">
            당첨각
          </Link>
          <nav aria-label="주 메뉴" className="-mx-2 hidden h-full sm:flex">
            {top.map(({ href, label }) => (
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
        </div>
      </header>

      <nav
        aria-label="하단 메뉴"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
      >
        <ul className="grid grid-cols-3">
          {bottom.map(({ href, label, icon }) => (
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
