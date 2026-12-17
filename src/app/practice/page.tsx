import type { Metadata } from "next";
import { PracticeForm } from "@/components/practice-form";

export const metadata: Metadata = { title: "자동 입력 연습", robots: { index: false } };

export default function PracticePage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">자동 입력 연습</h1>
      <p className="mt-1 text-sub">실제 이벤트가 아니에요. 입력한 내용은 어디로도 보내지 않아요.</p>
      <PracticeForm />
    </>
  );
}
