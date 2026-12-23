"use client";

import { openGuide } from "./guide-popup";

/** 사용 가이드 팝업을 다시 여는 버튼 */
export function GuideButton() {
  return (
    <button type="button" className="btn mt-6 w-full" onClick={openGuide}>
      📖 사용 가이드 보기
    </button>
  );
}
