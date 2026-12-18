"use client";

import { useState } from "react";
import type { EventItem } from "@/lib/types";

const pad = (n: number) => String(n).padStart(2, "0");
const toKey = (year: number, month: number, day: number) => `${year}-${pad(month + 1)}-${pad(day)}`;
const todayKey = () => {
  const now = new Date();
  return toKey(now.getFullYear(), now.getMonth(), now.getDate());
};

/** 처음 보여 줄 달: 오늘 이후 가장 가까운 발표가 있는 달, 없으면 이번 달 */
function firstMonth(dates: string[]) {
  const today = todayKey();
  const next = dates.filter((date) => date >= today).sort()[0];
  const [year, month] = (next ?? today).split("-").map(Number);
  return { year, month: month - 1 };
}

/**
 * 응모를 마친 이벤트의 당첨 발표일을 달력에 보여 준다.
 * 날짜를 누르면 그날 발표하는 이벤트만 아래 목록에 남는다.
 */
export function AnnounceCalendar({
  events,
  selected,
  onSelect,
}: {
  events: EventItem[];
  selected: string | null;
  onSelect: (date: string | null) => void;
}) {
  const counts = new Map<string, number>();
  for (const { announceDate } of events) if (announceDate) counts.set(announceDate, (counts.get(announceDate) ?? 0) + 1);
  const [view, setView] = useState(() => firstMonth([...counts.keys()]));
  const undecided = events.filter((event) => !event.announceDate).length;

  const { year, month } = view;
  const startWeekday = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const today = todayKey();
  const move = (step: number) => {
    const date = new Date(year, month + step, 1);
    setView({ year: date.getFullYear(), month: date.getMonth() });
  };

  return (
    <section aria-label="당첨 발표 달력" className="mt-3 rounded-xl bg-card p-3 sm:p-4">
      <div className="flex items-center justify-between">
        <button type="button" className="btn size-11 px-0" aria-label="이전 달" onClick={() => move(-1)}>
          ‹
        </button>
        <h2 className="text-base font-bold tabular-nums" aria-live="polite">
          {year}년 {month + 1}월 당첨 발표
        </h2>
        <button type="button" className="btn size-11 px-0" aria-label="다음 달" onClick={() => move(1)}>
          ›
        </button>
      </div>
      <div className="mt-2 grid grid-cols-7 text-center text-xs text-sub" aria-hidden="true">
        {[..."일월화수목금토"].map((weekday) => (
          <span key={weekday} className="py-1">
            {weekday}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {Array.from({ length: startWeekday }, (_, index) => (
          <span key={`blank-${index}`} />
        ))}
        {Array.from({ length: days }, (_, index) => {
          const day = index + 1;
          const key = toKey(year, month, day);
          const count = counts.get(key) ?? 0;
          const isSelected = selected === key;
          const isToday = today === key;
          return (
            <button
              key={key}
              type="button"
              disabled={count === 0}
              aria-pressed={isSelected}
              aria-label={`${month + 1}월 ${day}일${count ? `, 발표 ${count}건` : ""}${isToday ? ", 오늘" : ""}`}
              onClick={() => onSelect(isSelected ? null : key)}
              className={`mx-auto flex size-11 flex-col items-center justify-center rounded-lg text-sm tabular-nums ${
                isSelected
                  ? "bg-ink font-bold text-white"
                  : count
                    ? "bg-mark/60 font-bold"
                    : "text-sub"
              } ${isToday && !isSelected ? "ring-2 ring-stamp" : ""}`}
            >
              {day}
              {count > 0 && <span className="text-[10px] leading-none">{count}건</span>}
            </button>
          );
        })}
      </div>
      <p className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-sub">
        <span>
          {selected ? "이 날 발표하는 이벤트만 보여 드려요." : "발표가 있는 날을 누르면 그날 이벤트만 볼 수 있어요."}
          {undecided > 0 && ` 발표일 미정 ${undecided}건.`}
        </span>
        {selected && (
          <button type="button" className="link min-h-11 font-semibold text-ink" onClick={() => onSelect(null)}>
            전체 보기
          </button>
        )}
      </p>
    </section>
  );
}
