"use client";

import { useEffect, useState } from "react";
import { ICON_PHONE, SettingRow } from "@/components/setting-row";
import { useIsSiteApk } from "@/components/transfer";
import { askAppUpdate, canAskAppUpdate, useIsApp, useVersion, versionBelow } from "@/lib/extension";

/**
 * 계정 화면의 앱 버전 줄(앱 안에서만). 사이트의 /app/version.json과 비교해 새 버전이 있으면 [업데이트]를 보여 준다.
 * 앱은 열 때 30분마다만 새 버전을 확인하므로, 배포 직후에도 여기서 바로 업데이트할 수 있게 한다.
 * 버튼은 dangcheomgak:update를 보내고, 앱(0.6.1부터)이 새 설치 파일을 받아 설치 화면을 연다.
 * version.json은 사이트 APK의 버전이라 사이트 APK에만 견준다. Play 판은 Play 스토어가 업데이트하므로 견주지 않는다
 * (Play 1.0.0이 사이트 APK 1.0.1을 보고 '새 버전이 있어요'라고 하던 것). 사이트 APK 표시(DangcheomgakSite)는 1.0.1부터라,
 * 표시가 없어도 1.0.0보다 낮으면 업데이트를 안내한다. 이 앱은 예전 사이트 APK일 수도, Play 비공개 테스트(0.8.0)일 수도 있어
 * 버전 번호는 말하지 않는다. [업데이트]는 사이트 APK면 1.0.1을 받고, Play 판이면 Play 업데이트(1.0.0)를 연다.
 * Play 판은 version.json의 play(Play 심사를 통과해 게시된 버전)와 견준다. 앱은 열 때 Play 인앱 업데이트를 묻지만
 * Play가 새 버전을 늦게 알아채는 기기가 있어, 여기서 [업데이트]를 누르면 바로 Play 업데이트(안 되면 Play 앱 화면)를 연다.
 */
export function AppVersion() {
  const isApp = useIsApp();
  const version = useVersion();
  const siteApk = useIsSiteApk();
  const selfUpdate = siteApk || (version !== "" && versionBelow(version, [1, 0, 0]));
  const [latest, setLatest] = useState<string | null>(null);
  const [playLatest, setPlayLatest] = useState<string | null>(null);
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    if (!isApp || !version) return;
    let alive = true;
    fetch("/app/version.json", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((release: { versionName?: string; play?: { versionName?: string } } | null) => {
        if (!alive) return;
        if (typeof release?.versionName === "string") setLatest(release.versionName);
        if (typeof release?.play?.versionName === "string") setPlayLatest(release.play.versionName);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isApp, version]);

  if (!isApp || !version) return null;
  const newer = selfUpdate && latest !== null && versionBelow(version, latest.split(".").map(Number));
  const playNewer = !selfUpdate && playLatest !== null && versionBelow(version, playLatest.split(".").map(Number));

  const text = !selfUpdate
    ? playNewer
      ? asked
        ? "Play 스토어에서 새 버전을 받아요."
        : `새 버전 ${playLatest}${subjectParticle(playLatest)} 있어요.`
      : playLatest === null
        ? "업데이트는 Play 스토어에서 받아요."
        : "최신 버전이에요."
    : latest === null
      ? "새 버전을 확인하고 있어요."
      : newer
        ? asked
          ? "새 버전을 받고 있어요. 설치 화면이 뜨면 설치를 눌러 주세요."
          : siteApk
            ? `새 버전 ${latest}${subjectParticle(latest)} 있어요.`
            : "새 버전이 있어요."
        : "최신 버전이에요.";

  return (
    <SettingRow
      icon={ICON_PHONE}
      title={`앱 버전 ${version}`}
      text={text}
      action={
        (newer || playNewer) &&
        canAskAppUpdate(version) && (
          <button
            type="button"
            className="btn btn-primary h-10 min-h-0 shrink-0 px-4 text-[15px]"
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
        )
      }
    />
  );
}

/** 버전 번호 뒤에 붙는 '이/가'. 마지막 숫자를 읽는 소리(영·일·이·삼…)로 고른다. */
export function subjectParticle(version: string) {
  return "2459".includes(version.at(-1) ?? "") ? "가" : "이";
}
