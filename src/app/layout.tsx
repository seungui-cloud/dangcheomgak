import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { AppMarker } from "@/components/app-marker";
import { AppUpdateGate } from "@/components/app-update-gate";
import { GuidePopup } from "@/components/guide/guide-popup";
import { Tour } from "@/components/guide/tour";
import { RefreshOnReturn } from "@/components/refresh-on-return";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "당첨각", template: "%s | 당첨각" },
  description: "공공기관·지자체 무료 이벤트를 모아 보고, 확인한 뒤에만 응모 폼을 대신 채워 주는 안드로이드 앱이에요.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-app은 AppMarker가 화면을 그리기 전에 붙인다.
    <html lang="ko" suppressHydrationWarning>
      <head>
        <AppMarker />
      </head>
      <body className="min-h-dvh antialiased">
        <SiteHeader />
        <AppUpdateGate />
        <GuidePopup />
        <Tour />
        <RefreshOnReturn />
        <main className="mx-auto w-full max-w-3xl px-4 pt-5 pb-12 sm:pt-8 sm:pb-20">{children}</main>
        <footer className="mx-auto max-w-3xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] text-sm text-sub sm:pb-10">
          <Link href="/privacy" className="link">
            개인정보처리방침
          </Link>
          {/* 앱에서는 아래 메뉴의 계정에서 탈퇴한다. */}
          <span className="web-only">
            <span aria-hidden="true"> · </span>
            <Link href="/account" className="link">
              계정 삭제
            </Link>
          </span>
        </footer>
      </body>
    </html>
  );
}
