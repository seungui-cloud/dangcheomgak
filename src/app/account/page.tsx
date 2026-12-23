import type { Metadata } from "next";
import Link from "next/link";
import { AccountPanel } from "@/components/account-panel";
import { TesterCode } from "@/components/tester-code";

export const metadata: Metadata = { title: "계정" };

export default function AccountPage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">계정</h1>
      <AccountPanel />
      <TesterCode />
      <p className="mt-6">
        <Link href="/guide" className="link font-semibold">
          사용 가이드
        </Link>
        <span className="text-sub"> · 자동 응모, 직접 응모, 가족과 함께 응모하는 방법</span>
      </p>
    </>
  );
}
