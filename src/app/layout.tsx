import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { RefreshOnReturn } from "@/components/refresh-on-return";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "당첨각", template: "%s | 당첨각" },
  description: "무료 이벤트를 모아 응모 폼에 내 정보를 채워 주고, 당첨 발표일까지 챙겨 드려요.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body className="min-h-dvh antialiased">
        <SiteHeader />
        <RefreshOnReturn />
        <main className="mx-auto w-full max-w-3xl px-4 pt-5 pb-12 sm:pt-8 sm:pb-20">{children}</main>
        <footer className="mx-auto max-w-3xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] text-sm text-sub sm:pb-10">
          <Link href="/privacy" className="link">
            개인정보처리방침
          </Link>
        </footer>
      </body>
    </html>
  );
}
