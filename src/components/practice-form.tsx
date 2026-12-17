"use client";

import { useState } from "react";

/** 국내 응모 폼에서 자주 보이는 모양(라벨 없는 표, 나뉜 번호 칸)을 일부러 흉내 낸 연습용 폼 */
export function PracticeForm() {
  const [done, setDone] = useState(false);
  const row = "grid gap-2 border-b border-line py-4 sm:grid-cols-[8rem_1fr] sm:items-center";
  const part = "field max-w-24";

  return (
    <form
      className="mt-6 rounded-xl bg-card p-5 sm:p-7"
      autoComplete="off"
      onSubmit={(event) => {
        event.preventDefault();
        setDone(true);
      }}
    >
      <div className={row}>
        <span>이름</span>
        <input className="field" name="q1" aria-label="이름" />
      </div>
      <div className={row}>
        <span>연락처</span>
        <div className="flex items-center gap-2">
          <select className={part} name="p1" aria-label="연락처 앞자리" defaultValue="">
            <option value="">선택</option>
            <option>010</option>
            <option>011</option>
          </select>
          -
          <input className={part} name="p2" maxLength={4} aria-label="연락처 가운데 자리" />
          -
          <input className={part} name="p3" maxLength={4} aria-label="연락처 끝자리" />
        </div>
      </div>
      <label className={row}>
        <span>이메일</span>
        <input className="field" name="q3" type="email" />
      </label>
      <label className={row}>
        <span>주소</span>
        <input className="field" name="q4" />
      </label>
      <label className={row}>
        <span>추천인 이름</span>
        <input className="field" name="q5" />
      </label>
      <label className={row}>
        <span>퀴즈: 1년은 몇 달일까요?</span>
        <input className="field" name="q6" />
      </label>
      <label className="flex min-h-14 items-center gap-2">
        <input type="checkbox" name="agree" required className="size-5 accent-ink" />
        개인정보 수집에 동의합니다
      </label>
      <button type="submit" className="btn btn-primary mt-2">
        연습 제출
      </button>
      <p role="status" className="mt-3 font-semibold text-ok">
        {done && "잘했어요. 실제 응모도 이렇게 확인한 뒤 직접 제출하면 돼요."}
      </p>
    </form>
  );
}
