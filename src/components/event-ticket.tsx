"use client";

import Link from "next/link";
import { useState } from "react";
import { prizeEmoji } from "@/lib/categories";
import { daysUntil, formatDate, formatTime, isClosed } from "@/lib/dates";
import { changeStatus } from "@/lib/account";
import { sourceHost } from "@/lib/app";
import { noteManualApply } from "@/lib/manual";
import { usePoolLeft } from "@/lib/pool-left";
import { ME, recordKey } from "@/lib/store";
import {
  askAppUpdate,
  canAskAppUpdate,
  openAutoApply,
  useAutoApplyState,
  useIsApp,
  useVersion,
} from "@/lib/extension";
import { checkReadiness, describeReadiness } from "@/lib/readiness";
import { METHODS, PROFILE_LABELS, STATUSES, type EventItem, type Profile, type Status } from "@/lib/types";

/**
 * 주최 기관 공식 페이지(공고 원문)로 가는, 라벨 붙은 출처 링크.
 * 응모 버튼과 별개로 상세·카드에 항상 보여 준다(정부 정보 출처 표시).
 */
export function SourceLink({ event, className = "" }: { event: EventItem; className?: string }) {
  const host = sourceHost(event.url);
  if (!host) return null;
  return (
    <a
      href={event.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`link inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-ink ${className}`}
    >
      <span className="font-normal text-sub">출처</span>
      {host} 공식 페이지에서 보기
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5 fill-none stroke-current stroke-2">
        <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}

/** 마감일(응모함에서는 발표일)까지 남은 날. 하루 이내면 빨갛게 보인다. */
export function Due({ event }: { event: EventItem }) {
  const announcing = event.status === "applied";
  const date = announcing ? event.announceDate : event.deadline;
  const days = daysUntil(date);
  const finished = event.status === "won" || event.status === "lost";

  // 마감 시각이 있으면 마감일에 시각도 보여 준다. 그 시각이 지나면 그날도 '마감'이다.
  const closedToday = !announcing && days === 0 && isClosed(event);
  const time = !announcing && event.deadlineTime ? ` ${formatTime(event.deadlineTime)}` : "";

  let headline = "미정";
  if (finished) headline = STATUSES[event.status];
  else if (closedToday) headline = "마감";
  else if (days === 0) headline = "오늘";
  else if (days !== null) headline = days > 0 ? `D-${days}` : announcing ? "발표됨" : "마감";

  const urgent = !finished && !closedToday && days !== null && days >= 0 && days <= 1;
  const tone = urgent ? "bg-stamp text-white" : event.status === "won" ? "bg-ok text-white" : "bg-ink text-white";
  return (
    <div className="flex min-w-0 items-center gap-2 text-[13px]">
      {/* 줄어들면 '오늘'이 한 글자씩 세로로 꺾인다. 표시는 그대로 두고 옆 날짜가 줄바꿈한다. */}
      <strong className={`shrink-0 rounded-md px-2 py-0.5 font-extrabold whitespace-nowrap tabular-nums ${tone}`}>
        {headline}
      </strong>
      <span className="min-w-0 text-sub">
        {finished ? "결과" : announcing ? "당첨 발표" : "응모 마감"}
        {!finished && date && ` ${formatDate(date)}${time}`}
      </span>
    </div>
  );
}

/** 응모 전 이벤트의 당첨 발표일. 응모 완료면 위의 Due가 이미 발표일을 보여 준다. */
export function Announce({ event, className = "" }: { event: EventItem; className?: string }) {
  if (event.status !== "todo") return null;
  return (
    <p className={`text-sm text-sub ${className}`}>
      {event.announceDate ? `당첨 발표 ${formatDate(event.announceDate)}` : "발표일 미정"}
    </p>
  );
}

/** 경품. 사용자에게 가장 중요한 정보라 제목보다 크게 보여 준다. */
export function Prize({ event, className = "" }: { event: EventItem; className?: string }) {
  return (
    <p className={`leading-snug font-extrabold break-words ${className}`}>
      {event.prize ? (
        <>
          <span aria-hidden="true">{prizeEmoji(event)} </span>
          {event.prize}
        </>
      ) : (
        <span className="text-sub">경품 정보 없음</span>
      )}
    </p>
  );
}

const LEVEL_STYLE = {
  ready: { text: "text-ok", dot: "bg-ok" },
  check: { text: "text-ink", dot: "bg-[#d29b00]" },
  missing: { text: "text-stamp", dot: "bg-stamp" },
  blocked: { text: "text-stamp", dot: "bg-stamp" },
} as const;

/** 저장한 정보로 응모할 수 있는지 한 줄로 알려 준다. */
function Readiness({ event, profile }: { event: EventItem; profile: Profile | null }) {
  if (!profile) return null;
  const readiness = checkReadiness(event, profile);
  const style = LEVEL_STYLE[readiness.level];
  return (
    <p className={`mt-3 flex items-start gap-2 text-sm font-semibold ${style.text}`}>
      <span aria-hidden="true" className={`mt-[7px] size-1.5 shrink-0 rounded-full ${style.dot}`} />
      <span>
        {describeReadiness(readiness)}
        {readiness.missing.length > 0 && (
          <Link href={`/profile#${readiness.missing[0]}`} className="link ml-2 text-ink">
            입력하기
          </Link>
        )}
      </span>
    </p>
  );
}

/** 필요한 정보, 직접 할 일, 주최 측 안내. 목록이 길어지지 않게 접어 둔다. */
function Details({ event, profile }: { event: EventItem; profile: Profile | null }) {
  return (
    <details open className="group mt-3 rounded-lg bg-ground/60 text-sm">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-3.5 font-semibold text-sub [&::-webkit-details-marker]:hidden">
        응모 조건과 안내
        <svg aria-hidden="true" viewBox="0 0 12 8" className="w-3 transition-transform group-open:rotate-180">
          <path d="m1 1.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </summary>
      <div className="px-3.5 pb-3.5">
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5">
          <dt className="text-sub">필요한 정보</dt>
          <dd className="flex flex-wrap gap-x-3 gap-y-1">
            {event.fields.length === 0 && <span className="text-sub">없음</span>}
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
          {event.tasks.length > 0 && (
            <>
              <dt className="text-sub">직접 할 일</dt>
              <dd>
                {event.tasks.map((task, index) => (
                  <span key={index}>
                    {index > 0 && ", "}
                    {typeof task === "string" ? (
                      task
                    ) : (
                      <a href={task.url} target="_blank" rel="noopener noreferrer" className="link font-semibold text-ink">
                        {task.text}
                      </a>
                    )}
                  </span>
                ))}
              </dd>
            </>
          )}
        </dl>
        {event.note && <p className="mt-2.5 leading-relaxed text-sub">{event.note}</p>}
      </div>
    </details>
  );
}

/** 준비된 답변(답변 모음)이 있는 이벤트면 남은 자리/전체를 작은 배지로 보여 준다. 다 나가면 흐리게. */
export function PoolBadge({ event }: { event: EventItem }) {
  const pool = usePoolLeft(event.id, event.auto?.pooled === true);
  if (!pool) return null;
  return (
    <span
      title={`준비된 답변 ${pool.size}개 중 ${pool.left}개 남음`}
      className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-bold whitespace-nowrap ${
        pool.left > 0 ? "bg-[#fff4e6] text-[#c2410c]" : "bg-ground text-sub"
      }`}
    >
      {pool.left > 0 ? `💬 ${pool.left}/${pool.size}` : "💬 마감"}
    </span>
  );
}

function AutoApplyButton({ event, personId }: { event: EventItem; personId: string }) {
  const state = useAutoApplyState(event.auto?.runner ?? [0, 2, 0]);
  const isApp = useIsApp();
  const version = useVersion();
  const wide = "col-span-2 h-12 text-base";
  // 채우고 멈추기: 아는 칸만 채우고 제출은 사용자가 한다.
  const label = event.auto?.fillOnly ? "자동으로 채우기" : "자동 응모하기";

  if (state === "ready") {
    return (
      <button
        type="button"
        data-tour="auto-apply"
        className={`btn btn-primary ${wide}`}
        onClick={() => openAutoApply(event.id, personId, version)}
      >
        {label}
      </button>
    );
  }
  if (state === "update" && isApp && canAskAppUpdate(version)) {
    return (
      <button type="button" className={`btn btn-primary ${wide}`} onClick={askAppUpdate}>
        앱 업데이트하고 {label}
      </button>
    );
  }
  if (state === "update" && isApp) {
    // 0.6.0까지의 앱은 앱 안에서 새 버전을 받을 수 없다.
    return (
      <p className="col-span-2 py-2 text-center text-sm leading-relaxed text-sub">
        앱을 업데이트하면 자동 응모할 수 있어요. 휴대폰의 Chrome에서 dangcheomgak.vercel.app/install 을 열고
        안드로이드 앱 받기를 눌러 설치해 주세요. 내 정보와 기록은 그대로 남아요.
      </p>
    );
  }
  return (
    <Link href="/install" className={`btn btn-primary ${wide}`}>
      {state === "update" ? `업데이트하고 ${label}` : label}
    </Link>
  );
}

/** personId: 누구로 응모하는지. 응모 기록과 자동 응모 확인 화면의 기본 선택에 쓴다. */
export function EventTicket({
  event,
  profile,
  personId = ME,
}: {
  event: EventItem;
  profile: Profile | null;
  personId?: string;
}) {
  const applyHref = event.applyUrl ?? event.url;
  const todo = event.status === "todo";
  const offersAuto = todo && event.auto !== undefined;
  const key = recordKey(event.id, personId);
  const mark = (status: Status) => changeStatus(key, status);
  const facts = [event.host, METHODS[event.method]];
  // 직접 응모하러 간 기록 열쇠. 돌아오면 응모를 마쳤는지 묻는다. 앱은 접수 안내를 보면 저절로 '응모함'으로 바꾼다.
  const [wentFor, setWentFor] = useState<string | null>(null);
  const asking = todo && wentFor === key;
  const goApply = () => {
    noteManualApply(event, key, applyHref);
    setWentFor(key);
  };

  return (
    <article className="ticket">
      <div className="px-4 pt-4 pb-4 sm:px-5">
        <div className="flex items-center justify-between gap-2">
          <Due event={event} />
          {offersAuto && (
            <span className="shrink-0 rounded-md bg-mark px-2 py-0.5 text-xs font-bold whitespace-nowrap">자동 응모</span>
          )}
        </div>
        {/* 마감일, 경품, 발표일을 앞세우고 이벤트 이름은 작게 아래에 둔다. */}
        <Prize event={event} className="mt-3 text-[22px]" />
        <div className="mt-1 flex items-center justify-between gap-2">
          <Announce event={event} />
          {offersAuto && <PoolBadge event={event} />}
        </div>
        <h1 className="mt-3 text-[15px] leading-snug font-semibold">{event.title}</h1>
        <p className="mt-0.5 text-sm text-sub">{facts.join(" · ")}</p>
        {/* 주최 기관 공식 페이지로 가는 출처 링크를 응모 버튼과 별개로 항상 보여 준다. */}
        <SourceLink event={event} className="mt-1.5" />
        {todo && <Readiness event={event} profile={profile} />}
        {/* 정답은 여기서 보여 주지 않는다. 직접 응모하러 가면 앱이 이벤트 페이지 아래에 하나씩 보여 준다. */}
        {todo && event.answers && event.answers.length > 0 && (
          <p className="mt-3 rounded-lg bg-mark/40 px-3 py-2 text-sm">
            정답 {event.answers.length}개는 직접 응모하실 때 화면 하단에 차례로 안내해 드려요.
          </p>
        )}
        <Details event={event} profile={profile} />
      </div>

      <div className="ticket-actions grid grid-cols-2 gap-2 px-4 py-3 sm:px-5">
        {offersAuto && <AutoApplyButton event={event} personId={personId} />}
        {asking && (
          <div role="status" className="col-span-2 rounded-lg bg-mark px-3 py-2.5 text-sm leading-relaxed">
            <p className="font-bold">응모를 마쳤나요?</p>
            <p>제출을 마치셨다면 아래 &lsquo;응모했어요&rsquo;를 눌러 주세요. 앱에서는 접수 안내가 확인되면 자동으로 기록돼요.</p>
            <button type="button" className="link mt-1 min-h-10 text-sub" onClick={() => setWentFor(null)}>
              아직 안 했어요
            </button>
          </div>
        )}
        {todo && (
          <>
            <a
              href={applyHref}
              onClick={goApply}
              target="_blank"
              rel="noopener noreferrer"
              className={`btn ${offersAuto || asking ? "" : "btn-primary"} ${asking ? "col-span-2" : ""}`}
            >
              {offersAuto ? "직접 응모하기" : "응모하러 가기"}
            </a>
            <button
              type="button"
              className={`btn ${asking ? "btn-primary" : ""} ${asking ? "col-span-2" : ""}`}
              onClick={() => mark("applied")}
            >
              응모했어요
            </button>
            {event.applyUrl && (
              <a
                href={event.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link col-span-2 min-h-11 content-center text-center text-sm text-sub"
              >
                공고 보기
              </a>
            )}
          </>
        )}
        {!todo && (
          <div className="col-span-2 flex items-center justify-between">
            <a href={event.url} target="_blank" rel="noopener noreferrer" className="link min-h-11 content-center text-sm text-sub">
              페이지 열기
            </a>
            <button
              type="button"
              className="link min-h-11 px-2 text-sm text-sub"
              onClick={() => mark("todo")}
            >
              되돌리기
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
