"use client";

import { Chevron, ICON_BOOK, SettingIcon } from "@/components/setting-row";
import { openGuide } from "./guide-popup";

/** 사용 가이드 팝업을 다시 여는 줄(계정 화면의 설정 목록) */
export function GuideButton() {
  return (
    <button
      type="button"
      className="flex w-full items-center gap-3.5 px-5 py-4 text-left hover:bg-ground/50 active:bg-ground sm:px-6"
      onClick={openGuide}
    >
      <SettingIcon>{ICON_BOOK}</SettingIcon>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">사용 가이드</span>
        <span className="mt-0.5 block text-sm text-sub">당첨각 쓰는 법을 다시 볼 수 있어요.</span>
      </span>
      <Chevron />
    </button>
  );
}
