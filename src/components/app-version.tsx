"use client";

import { useEffect, useState } from "react";
import { askAppUpdate, canAskAppUpdate, useIsApp, useVersion, versionBelow } from "@/lib/extension";

/**
 * 계정 화면의 앱 버전 줄(앱 안에서만). 사이트의 /app/version.json과 비교해 새 버전이 있으면 [업데이트]를 보여 준다.
 * 앱은 열 때 30분마다만 새 버전을 확인하므로, 배포 직후에도 여기서 바로 업데이트할 수 있게 한다.
 * 버튼은 dangcheomgak:update를 보내고, 앱(0.6.1부터)이 새 설치 파일을 받아 설치 화면을 연다.
 */
export function AppVersion() {
  const isApp = useIsApp();
  const version = useVersion();
  const [latest, setLatest] = useState<string | null>(null);
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    if (!isApp) return;
    let alive = true;
    fetch("/app/version.json", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((release: { versionName?: string } | null) => {
        if (alive && typeof release?.versionName === "string") setLatest(release.versionName);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isApp]);

  if (!isApp || !version) return null;
  const newer = latest !== null && versionBelow(version, latest.split(".").map(Number));

  return (
    <section className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-card p-5 sm:p-8">
      <div className="min-w-0">
        <h2 className="text-lg font-bold">앱 버전 {version}</h2>
        <p className="mt-0.5 text-sm text-sub">
          {latest === null
            ? "새 버전을 확인하고 있어요."
            : newer
              ? asked
                ? "새 버전을 받고 있어요. 설치 화면이 뜨면 설치를 눌러 주세요."
                : `새 버전 ${latest}이 있어요.`
              : "최신 버전이에요."}
        </p>
      </div>
      {newer && canAskAppUpdate(version) && (
        <button
          type="button"
          className="btn btn-primary h-11 shrink-0 px-5"
          disabled={asked}
          onClick={() => {
            setAsked(true);
            askAppUpdate();
            // 설치를 취소하고 돌아오면 다시 누를 수 있게 한다.
            setTimeout(() => setAsked(false), 15_000);
          }}
        >
          업데이트
        </button>
      )}
    </section>
  );
}
