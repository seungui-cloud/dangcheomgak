"use client";

import Link from "next/link";
import { daysUntil, formatDate } from "@/lib/dates";
import { changeStatus } from "@/lib/account";
import { openAutoApply, useAutoApplyState, useIsApp } from "@/lib/extension";
import { checkReadiness, describeReadiness } from "@/lib/readiness";
import { METHODS, PROFILE_LABELS, STATUSES, type EventItem, type Profile, type Status } from "@/lib/types";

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
    <div className="ticket-stub">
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

const LEVEL_STYLE = {
  ready: "text-ok",
  check: "text-ink",
  missing: "text-stamp",
  blocked: "text-stamp",
} as const;

/** 필요한 정보와, 저장한 정보로 응모할 수 있는지를 보여 준다. */
function Requirements({ event, profile }: { event: EventItem; profile: Profile | null }) {
  const readiness = checkReadiness(event, profile);
  return (
    <div className="mt-3 rounded-lg bg-ground/60 px-3.5 py-3 text-sm">
      {profile ? (
        <p className={`font-bold ${LEVEL_STYLE[readiness.level]}`}>
          {describeReadiness(readiness)}
          {readiness.missing.length > 0 && (
            <Link href={`/profile#${readiness.missing[0]}`} className="link ml-2 inline-block py-1 text-ink">
              입력하기
            </Link>
          )}
        </p>
      ) : (
        <p className="font-bold">내 정보를 저장하면 응모할 수 있는지 알려 드려요</p>
      )}
      <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5">
        <dt className="text-sub">필요한 정보</dt>
        <dd className="flex flex-wrap gap-x-3 gap-y-1">
          {event.fields.map((field) => {
            const has = Boolean(profile?.[field]);
            return (
              <span key={field} className={has ? "font-semibold text-ok" : "font-semibold"}>
                {PROFILE_LABELS[field]}
                {profile && (
                  <>
                    <span aria-hidden="true"> {has ? "✓" : "✕"}</span>
                    <span className="sr-only">{has ? " 저장됨" : " 없음"}</span>
                  </>
                )}
              </span>
            );
          })}
        </dd>
        <dt className="text-sub">직접 할 일</dt>
        <dd>{event.tasks.join(", ")}</dd>
      </dl>
    </div>
  );
}

export function EventTicket({ event, profile }: { event: EventItem; profile: Profile | null }) {
  const recipe = event.auto?.recipe;
  const autoState = useAutoApplyState(Boolean(recipe?.confirm || recipe?.done));
  const isApp = useIsApp();
  const offersAuto = event.status === "todo" && event.auto !== undefined;
  const mark = (status: Status) => changeStatus(event.id, status);
  const facts = [event.host, METHODS[event.method], event.prize].filter(Boolean);

  return (
    <li className="ticket">
      <div className="min-w-0 p-4 sm:p-5">
        <h3 className="text-[17px] leading-snug font-bold">{event.title}</h3>
        <p className="mt-1 text-sm text-sub">{facts.join(", ")}</p>
        {event.status === "todo" && <Requirements event={event} profile={profile} />}
        {event.note && <p className="mt-2 text-sm text-sub">{event.note}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {offersAuto &&
            (autoState === "ready" ? (
              <button type="button" className="btn btn-primary" onClick={() => openAutoApply(event.id)}>
                자동 응모하기
              </button>
            ) : autoState === "update" && isApp ? (
              <span className="text-sm text-sub">앱을 업데이트하면 자동 응모할 수 있어요.</span>
            ) : (
              <Link href="/install" className="btn btn-primary">
                {autoState === "update" ? "업데이트하고 자동 응모하기" : "자동 응모하기"}
              </Link>
            ))}
          <a
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`btn ${event.status === "todo" && !offersAuto ? "btn-primary" : ""}`}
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
