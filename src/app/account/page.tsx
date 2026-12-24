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
      <AppVersion />
      <TesterCode />
      <GuideButton />
    </>
  );
}
