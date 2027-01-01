"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { subjectParticle } from "@/components/app-version";
import { Sheet } from "@/components/sheet";
import { useIsSiteApk } from "@/components/transfer";
import { askAppUpdate, canAskAppUpdate, useIsApp, useVersion, versionBelow } from "@/lib/extension";

/** Play 판 최신 버전과 새 버전 소식(version.json의 play). 심사를 통과해 게시된 뒤에 올린다. */
type PlayRelease = { versionName: string; notice?: { title: string; items: string[] } };

/** '나중에'로 미룬 버전과 그 시각. 버전이 바뀌면 다시 보여 준다. */
const SNOOZE_KEY = "dangcheomgak.update-notice-snoozed";
const SNOOZE_MS = 24 * 60 * 60 * 1000;
const subscribeStorage = (listener: () => void) => {
  window.addEventListener("storage", listener);
  window.addEventListener("dangcheomgak:update-notice", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("dangcheomgak:update-notice", listener);
  };
};
/** 하루가 안 지난 '나중에'면 그 버전, 아니면 빈 글자 */
const readSnoozed = () => {
  const [version, at] = (localStorage.getItem(SNOOZE_KEY) ?? "").split("@");
  return Date.now() - Number(at) < SNOOZE_MS ? version : "";
};

/**
 * Play에서 받은 앱이 최신이 아니면 새 버전 소식을 공통 카드(Sheet)로 띄운다. 바깥을 눌러도 닫히지 않는다(뒤로 가기는 '나중에').
 * 앱의 Play 업데이트 창은 바깥을 누르면 닫혀 지나가 버려서, 사이트에서도 한 번 더 알린다. 앱 배포 없이 바로 바뀐다.
 * [업데이트]는 앱에 dangcheomgak:update를 보내 Play 업데이트 화면(안 되면 Play 앱 화면)을 연다.
 * [나중에]는 그 버전을 하루 동안 숨긴다. 사이트 APK는 Play로 옮기라는 카드(MoveToPlayNotice)가 따로 있어 보이지 않는다.
 */
export function UpdateNotice() {
  const isApp = useIsApp();
  const version = useVersion();
  const siteApk = useIsSiteApk();
  const snoozed = useSyncExternalStore(subscribeStorage, readSnoozed, () => "");
  const [play, setPlay] = useState<PlayRelease | null>(null);
  const [asked, setAsked] = useState(false);
  const playApp = isApp && version !== "" && !siteApk && !versionBelow(version, [1, 0, 0]);

  useEffect(() => {
    if (!playApp) return;
    let alive = true;
    fetch("/app/version.json", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((release: { play?: PlayRelease } | null) => {
        if (alive && typeof release?.play?.versionName === "string") setPlay(release.play);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [playApp]);

  if (!playApp || !play || !canAskAppUpdate(version)) return null;
  if (!versionBelow(version, play.versionName.split(".").map(Number))) return null;
  if (snoozed === play.versionName) return null;

  const notice = play.notice;
  const later = () => {
    localStorage.setItem(SNOOZE_KEY, `${play.versionName}@${Date.now()}`);
    window.dispatchEvent(new Event("dangcheomgak:update-notice"));
  };
  return (
    <Sheet
      open
      onClose={later}
      closeOnOutsideTap={false}
      icon="🎁"
      title={notice?.title ?? `새 버전 ${play.versionName}${subjectParticle(play.versionName)} 나왔어요`}
    >
      <p className="-mt-2 text-center">
        <span className="inline-flex rounded-full bg-mark px-2.5 py-1 text-xs font-extrabold">새 버전 {play.versionName}</span>
      </p>
      {notice && notice.items.length > 0 && (
        <ul className="mt-4 grid gap-2.5 rounded-2xl bg-ground px-4 py-3.5">
          {notice.items.map((item) => (
            <li key={item} className="flex gap-2.5 text-[15px] leading-snug">
              <span aria-hidden className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-bold text-white">
                ✓
              </span>
              {item}
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        className="btn btn-primary mt-5 h-12 w-full text-base"
        disabled={asked}
        onClick={() => {
          setAsked(true);
          askAppUpdate();
          // Play 화면에서 돌아오면 오늘은 다시 묻지 않는다.
          setTimeout(later, 1_500);
        }}
      >
        {asked ? "Play 스토어를 여는 중이에요" : "지금 업데이트"}
      </button>
      <button type="button" className="mt-1 h-11 w-full text-sm font-semibold text-sub" onClick={later}>
        나중에
      </button>
    </Sheet>
  );
}
