import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "당첨각", template: "%s | 당첨각" },
  description: "무료 이벤트를 모아 응모 폼에 내 정보를 채워 주고, 당첨 발표일까지 챙겨 드려요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body className="min-h-dvh antialiased">
        <SiteHeader />
        <main className="mx-auto w-full max-w-3xl px-4 pt-8 pb-20">{children}</main>
        <footer className="mx-auto max-w-3xl px-4 pb-10 text-sm text-sub">
          <Link href="/privacy" className="link">
            개인정보처리방침
          </Link>
        </footer>
      </body>
    </html>
  );
}
