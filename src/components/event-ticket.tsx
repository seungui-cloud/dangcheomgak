"use client";

import { daysUntil, formatDate } from "@/lib/dates";
import { setStatus } from "@/lib/store";
import { METHODS, NEEDS, STATUSES, type EventItem, type Status } from "@/lib/types";

function Stub({ event }: { event: EventItem }) {
  const announcing = event.status === "applied";
  const date = announcing ? event.announceDate : event.deadline;
  const days = daysUntil(date);
  const finished = event.status === "won" || event.status === "lost";

  let headline = "미정";
  if (finished) headline = STATUSES[event.status];
  else if (days === 0) headline = "오늘";
  else if (days !== null) headline = days > 0 ? `D-${days}` : announcing ? "발표됨" : "마감";

  const urgent = !finished && days !== null && days >= 0 && days <= 1;
  return (
    <div className="ticket-stub flex flex-col items-center justify-center px-2 text-center">
      <span className="text-xs text-sub">{finished ? "결과" : announcing ? "당첨 발표" : "응모 마감"}</span>
      <strong
        className={`text-xl font-extrabold tabular-nums ${
          urgent ? "text-stamp" : event.status === "won" ? "text-ok" : ""
        }`}
      >
        {headline}
      </strong>
      {!finished && date && <span className="text-xs text-sub">{formatDate(date)}</span>}
    </div>
  );
}

export function EventTicket({ event }: { event: EventItem }) {
  const mark = (status: Status) => setStatus(event.id, status);
  const facts = [event.host, METHODS[event.method], event.prize].filter(Boolean);

  return (
    <li className="ticket">
      <div className="min-w-0 p-4 sm:p-5">
        <h3 className="text-[17px] leading-snug font-bold">{event.title}</h3>
        <p className="mt-1 text-sm text-sub">{facts.join(", ")}</p>
        {event.needs.length > 0 && (
          <p className="mt-1 text-sm font-semibold">
            먼저 필요한 것: {event.needs.map((need) => NEEDS[need]).join(", ")}
          </p>
        )}
        {event.note && <p className="mt-2 text-sm text-sub">{event.note}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <a
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`btn ${event.status === "todo" ? "btn-primary" : ""}`}
          >
            {event.status === "todo" ? "응모하러 가기" : "페이지 열기"}
          </a>
          {event.status === "todo" && (
            <button type="button" className="btn" onClick={() => mark("applied")}>
              응모했어요
            </button>
          )}
          {event.status === "applied" && (
            <>
              <button type="button" className="btn" onClick={() => mark("won")}>
                당첨
              </button>
              <button type="button" className="btn" onClick={() => mark("lost")}>
                미당첨
              </button>
            </>
          )}
          {event.status !== "todo" && (
            <button
              type="button"
              className="link min-h-11 px-2 text-sm text-sub"
              onClick={() => mark(event.status === "applied" ? "todo" : "applied")}
            >
              되돌리기
            </button>
          )}
        </div>
      </div>
      <Stub event={event} />
    </li>
  );
}
