"use client";

import Link from "next/link";
import type { EventItem } from "@/lib/types";
import { Announce, Due, PoolBadge, Prize } from "./event-ticket";

/** 목록의 간단한 카드: 마감일(응모 완료면 발표일), 경품, 발표일, 작은 제목. 누르면 상세 화면에서 응모한다. */
export function EventCard({ event }: { event: EventItem }) {
  const offersAuto = event.status === "todo" && event.auto !== undefined;
  return (
    <li className="min-w-0">
      <Link
        href={`/events/${event.id}`}
        data-tour={offersAuto ? "auto-event" : undefined}
        className="ticket flex items-center gap-3 px-4 py-3.5 active:scale-[0.99] sm:px-5"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <Due event={event} />
            {offersAuto && (
              <span className="shrink-0 rounded-md bg-mark px-2 py-0.5 text-xs font-bold whitespace-nowrap">자동 응모</span>
            )}
          </div>
          {/* 마감일 다음으로 경품을 크게, 발표일, 이벤트 이름은 작게 */}
          <Prize event={event} className="mt-2 text-[17px]" />
          <div className="mt-0.5 flex items-center justify-between gap-2">
            <Announce event={event} />
            {offersAuto && <PoolBadge event={event} />}
          </div>
          {/* 주최 기관명을 제목 위에 또렷이 둔다(공식 서비스 오인 방지는 상세의 출처 링크·민간 고지로). */}
          <p className="mt-1.5 truncate text-xs font-semibold text-sub">주최 {event.host}</p>
          <h3 className="mt-0.5 truncate text-sm text-sub">{event.title}</h3>
        </div>
        <svg aria-hidden="true" viewBox="0 0 8 14" className="w-2 shrink-0 text-sub">
          <path d="m1 1 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </Link>
    </li>
  );
}
