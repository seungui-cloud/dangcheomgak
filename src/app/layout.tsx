import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { AppMarker } from "@/components/app-marker";
import { AppUpdateGate } from "@/components/app-update-gate";
import { GuidePopup } from "@/components/guide/guide-popup";
import { Tour } from "@/components/guide/tour";
import { RefreshOnReturn } from "@/components/refresh-on-return";
import { SiteHeader } from "@/components/site-header";
import { MoveToPlayNotice } from "@/components/transfer";
import { UpdateNotice } from "@/components/update-notice";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "당첨각", template: "%s | 당첨각" },
  description: "진행 중인 이벤트를 모아 주고, 확인한 뒤 자동으로 응모할 수 있게 도와주는 안드로이드 앱이에요.",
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
        <MoveToPlayNotice />
        <UpdateNotice />
        <main className="mx-auto w-full max-w-3xl px-4 pt-5 pb-12 sm:pt-8 sm:pb-20">{children}</main>
        <footer className="mx-auto max-w-3xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] text-sm text-sub sm:pb-10">
          {/* 정부·공공기관 공식 서비스로 오인하지 않도록 민간 앱임을 전 화면 하단에 밝힌다. */}
          <p className="mb-2 leading-relaxed">당첨각은 정부·공공기관과 무관한 민간 서비스입니다.</p>
          <Link href="/privacy" className="link">
            개인정보처리방침
          </Link>
          {/* 앱에서는 아래 메뉴의 계정에서 탈퇴한다. */}
          <span aria-hidden="true"> · </span>
          <Link href="/account/delete" className="link">
            계정·데이터 삭제
          </Link>
        </footer>
      </body>
    </html>
  );
}
