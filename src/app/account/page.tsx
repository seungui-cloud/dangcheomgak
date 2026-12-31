import type { Metadata } from "next";
import { AccountPanel } from "@/components/account-panel";
import { AppVersion } from "@/components/app-version";
import { GuideButton } from "@/components/guide/guide-button";
import { TesterCode } from "@/components/tester-code";

export const metadata: Metadata = { title: "계정" };

export default function AccountPage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">계정</h1>
      <AccountPanel />
      {/* 앱 버전·테스터 코드는 앱 안에서만 보여서, 웹에서는 사용 가이드 한 줄만 남는다. */}
      <section aria-label="앱 설정" className="mt-4 divide-y divide-line/60 overflow-hidden rounded-2xl bg-card">
        <AppVersion />
        <TesterCode />
        <GuideButton />
      </section>
    </>
  );
}
