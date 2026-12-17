"use client";

import { useExtensionConnected } from "@/lib/extension";

export function ExtensionStatus() {
  const connected = useExtensionConnected();
  return (
    <p
      role="status"
      className={`mt-6 rounded-xl px-5 py-4 font-semibold ${connected ? "bg-ok text-white" : "bg-mark"}`}
    >
      {connected ? "이 브라우저에 연결됐어요." : "아직 이 브라우저에 연결되지 않았어요."}
    </p>
  );
}
