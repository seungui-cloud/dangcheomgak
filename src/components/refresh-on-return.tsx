"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const STALE_AFTER = 10 * 60 * 1000;

/**
 * 앱이나 탭을 오래 열어 둔 채 돌아오면 이벤트 목록을 새로 받는다.
 * 앱은 화면을 다시 불러오지 않으므로, 이게 없으면 배포 전 목록(예전 응모 주소 등)이 계속 보인다.
 */
export function RefreshOnReturn() {
  const router = useRouter();
  useEffect(() => {
    let loadedAt = Date.now();
    const onVisible = () => {
      if (document.visibilityState !== "visible" || Date.now() - loadedAt < STALE_AFTER) return;
      loadedAt = Date.now();
      router.refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [router]);
  return null;
}
