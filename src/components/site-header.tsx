"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { startSync, useAccount } from "@/lib/account";
import { useIsApp } from "@/lib/extension";

const MENU = [
  { href: "/", label: "이벤트" },
  { href: "/profile", label: "내 정보" },
  { href: "/install", label: "자동 입력" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { status } = useAccount();
  const isApp = useIsApp();
  useEffect(startSync, []);

  const menu = [
    ...MENU.filter(({ href }) => !(isApp && href === "/install")),
    { href: "/account", label: status === "member" ? "계정" : "로그인" },
  ];

  return (
    <header className="border-b border-line bg-card">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-6 px-4 pt-3 sm:pt-0">
        <Link href="/" className="text-lg font-extrabold tracking-tight">
          당첨각
        </Link>
        <nav aria-label="주 메뉴" className="-mx-2 flex">
          {menu.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center border-b-2 px-2 text-[15px] sm:min-h-14 sm:px-3 ${
                  active ? "border-stamp font-bold" : "border-transparent text-sub hover:text-ink"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
