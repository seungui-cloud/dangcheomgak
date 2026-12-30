import type { Metadata } from "next";
import { MoveSteps } from "@/components/transfer";

export const metadata: Metadata = { title: "Play 스토어 버전으로 옮기기" };

/** 사이트에서 받은 APK를 Google Play 버전으로 옮기는 순서. 서명 키가 달라 덮어 설치되지 않아 지우고 새로 받아야 한다. */
export default function MovePage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">Play 스토어 버전으로 옮기기</h1>
      <p className="mt-1 max-w-prose text-sub">
        사이트에서 받은 앱을 Play 스토어 버전으로 이관해요. 세 단계면 옮길 수 있어요.
      </p>
      <MoveSteps />
    </>
  );
}
