"use client";

import Link from "next/link";
import { prizeEmoji } from "@/lib/categories";
import type { EventItem } from "@/lib/types";
import { Due } from "./event-ticket";

/** 목록의 간단한 카드: 마감일(응모 완료면 발표일)과 경품만. 누르면 상세 화면에서 응모한다. */
export function EventCard({ event }: { event: EventItem }) {
  const offersAuto = event.status === "todo" && event.auto !== undefined;
  return (
    <li className="min-w-0">
      <Link
        href={`/events/${event.id}`}
        className="ticket flex items-center gap-3 px-4 py-3.5 active:scale-[0.99] sm:px-5"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <Due event={event} />
            {offersAuto && (
              <span className="rounded-md bg-mark px-2 py-0.5 text-xs font-bold whitespace-nowrap">자동 응모</span>
            )}
          </div>
          <h3 className="mt-2 text-[16px] leading-snug font-bold">{event.title}</h3>
          {event.prize && (
            <p className="mt-1 truncate text-sm text-sub">
              <span aria-hidden="true">{prizeEmoji(event)} </span>
              {event.prize}
            </p>
          )}
        </div>
        <svg aria-hidden="true" viewBox="0 0 8 14" className="w-2 shrink-0 text-sub">
          <path d="m1 1 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </Link>
    </li>
  );
}
