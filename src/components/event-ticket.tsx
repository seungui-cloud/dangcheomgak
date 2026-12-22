"use client";

import Link from "next/link";
import { useState } from "react";
import { prizeEmoji } from "@/lib/categories";
import { daysUntil, formatDate } from "@/lib/dates";
import { changeStatus } from "@/lib/account";
import { noteManualApply } from "@/lib/manual";
import { ME, recordKey } from "@/lib/store";
import {
  askAppUpdate,
  canAskAppUpdate,
  openAutoApply,
  requiredRunner,
  useAutoApplyState,
  useIsApp,
  useVersion,
} from "@/lib/extension";
import { checkReadiness, describeReadiness } from "@/lib/readiness";
import { METHODS, PROFILE_LABELS, STATUSES, type EventItem, type Profile, type Status } from "@/lib/types";

/** 마감일(응모함에서는 발표일)까지 남은 날. 하루 이내면 빨갛게 보인다. */
export function Due({ event }: { event: EventItem }) {
  const announcing = event.status === "applied";
  const date = announcing ? event.announceDate : event.deadline;
  const days = daysUntil(date);
  const finished = event.status === "won" || event.status === "lost";

  let headline = "미정";
  if (finished) headline = STATUSES[event.status];
  else if (days === 0) headline = "오늘";
  else if (days !== null) headline = days > 0 ? `D-${days}` : announcing ? "발표됨" : "마감";

  const urgent = !finished && days !== null && days >= 0 && days <= 1;
  const tone = urgent ? "bg-stamp text-white" : event.status === "won" ? "bg-ok text-white" : "bg-ink text-white";
  return (
    <div className="flex items-center gap-2 text-[13px]">
      <strong className={`rounded-md px-2 py-0.5 font-extrabold tabular-nums ${tone}`}>{headline}</strong>
      <span className="text-sub">
        {finished ? "결과" : announcing ? "당첨 발표" : "응모 마감"}
        {!finished && date && ` ${formatDate(date)}`}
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

/** 누른 그 순간에 바로 복사한다. 이어서 다른 앱을 열어도 복사가 끝나 있도록 기다리지 않는 방식을 먼저 쓴다. */
function copyNow(text: string): boolean {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.append(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  return ok;
}

async function writeClipboard(text: string) {
  if (copyNow(text)) return;
  await navigator.clipboard.writeText(text);
}

/** 정답을 적을 곳의 이름. 버튼에 '정답 복사하고 인스타 열기'처럼 쓴다. */
function placeName(url: string) {
  const host = new URL(url).hostname;
  const is = (domain: string) => host === domain || host.endsWith(`.${domain}`);
  if (is("instagram.com")) return "인스타";
  if (is("blog.naver.com")) return "블로그";
  if (is("form.naver.com")) return "네이버 폼";
  if (is("youtube.com") || is("youtu.be")) return "유튜브";
  if (is("docs.google.com") || is("forms.gle")) return "구글 폼";
  return "";
}

/** 댓글이나 폼에 직접 적어야 하는 정답. 찾아 옮겨 적지 않도록 크게 보여 주고 복사하게 한다. */
const sameUrl = (a: string, b: string) => a.replace(/\/+$/, "") === b.replace(/\/+$/, "");

function Answers({ answers, applyHref }: { answers: NonNullable<EventItem["answers"]>; applyHref: string }) {
  const [copied, setCopied] = useState<number | null>(null);
  const copy = async (index: number, text: string) => {
    try {
      await writeClipboard(text);
      setCopied(index);
      setTimeout(() => setCopied((current) => (current === index ? null : current)), 2000);
    } catch {
      setCopied(null);
    }
  };
  return (
    <ul className="mt-3 grid gap-2" aria-label="정답">
      {answers.map((answer, index) => {
        const done = copied === index;
        const place = answer.url ? placeName(answer.url) : "";
        return (
          <li key={index} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-mark/40 py-2 pr-2 pl-3.5">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-sub">{answer.label}</p>
              <p className="text-lg leading-snug font-extrabold break-words">{answer.text}</p>
            </div>
            {/* 응모 주소와 같은 곳이면 아래 응모 버튼이 정답 복사까지 한다. */}
            {answer.url && !sameUrl(answer.url, applyHref) ? (
              // 복사를 먼저 하고, 링크가 그대로 새 창(앱에서는 해당 앱)을 연다.
              <a
                href={answer.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary w-full text-sm"
                onClick={() => void copy(index, answer.text)}
              >
                <span aria-live="polite">
                  {done ? "복사했어요. 붙여넣어 주세요" : `정답 복사하고 ${place ? `${place} ` : ""}열기`}
                </span>
              </a>
            ) : (
              <button type="button" className="btn shrink-0 px-3 text-sm" onClick={() => copy(index, answer.text)}>
                <span aria-live="polite">{done ? "복사했어요" : "정답 복사"}</span>
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function AutoApplyButton({ event, personId }: { event: EventItem; personId: string }) {
  const state = useAutoApplyState(requiredRunner(event.auto));
  const isApp = useIsApp();
  const version = useVersion();
  const wide = "col-span-2 h-12 text-base";
  // 채우고 멈추기: 아는 칸만 채우고 제출은 사용자가 한다.
  const label = event.auto?.recipe.stopBeforeSubmit ? "자동으로 채우기" : "자동 응모하기";

  if (state === "ready") {
    return (
      <button type="button" className={`btn btn-primary ${wide}`} onClick={() => openAutoApply(event.id, personId, version)}>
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
  // 정답을 적을 곳이 응모 폼이면 응모 버튼 하나로 복사와 이동을 함께 한다.
  const applyAnswer = event.answers?.find((answer) => answer.url && sameUrl(answer.url, applyHref));
  const todo = event.status === "todo";
  const offersAuto = todo && event.auto !== undefined;
  const key = recordKey(event.id, personId);
  const mark = (status: Status) => changeStatus(key, status);
  const facts = [event.host, METHODS[event.method]];
  // 직접 응모하러 간 기록 열쇠. 돌아오면 응모를 마쳤는지 묻는다. 앱은 접수 안내를 보면 저절로 '응모함'으로 바꾼다.
  const [wentFor, setWentFor] = useState<string | null>(null);
  const asking = todo && wentFor === key;
  const goApply = () => {
    if (applyAnswer) void writeClipboard(applyAnswer.text).catch(() => {});
    noteManualApply(event, key, applyHref);
    setWentFor(key);
  };

  return (
    <article className="ticket">
      <div className="px-4 pt-4 pb-4 sm:px-5">
        <div className="flex items-center justify-between gap-2">
          <Due event={event} />
          {offersAuto && (
            <span className="rounded-md bg-mark px-2 py-0.5 text-xs font-bold whitespace-nowrap">자동 응모</span>
          )}
        </div>
        {/* 마감일, 경품, 발표일을 앞세우고 이벤트 이름은 작게 아래에 둔다. */}
        <Prize event={event} className="mt-3 text-[22px]" />
        <Announce event={event} className="mt-1" />
        <h1 className="mt-3 text-[15px] leading-snug font-semibold">{event.title}</h1>
        <p className="mt-0.5 text-sm text-sub">{facts.join(" · ")}</p>
        {todo && <Readiness event={event} profile={profile} />}
        {todo && event.answers && event.answers.length > 0 && <Answers answers={event.answers} applyHref={applyHref} />}
        <Details event={event} profile={profile} />
      </div>

      <div className="ticket-actions grid grid-cols-2 gap-2 px-4 py-3 sm:px-5">
        {offersAuto && <AutoApplyButton event={event} personId={personId} />}
        {asking && (
          <div role="status" className="col-span-2 rounded-lg bg-mark px-3 py-2.5 text-sm leading-relaxed">
            <p className="font-bold">응모를 마쳤나요?</p>
            <p>제출했다면 아래 &lsquo;응모했어요&rsquo;를 눌러 주세요. 앱에서는 접수 안내가 보이면 저절로 응모함으로 옮겨요.</p>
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
              className={`btn ${offersAuto || asking ? "" : "btn-primary"} ${applyAnswer || asking ? "col-span-2" : ""}`}
            >
              {applyAnswer && "정답 복사하고 "}
              {offersAuto ? "직접 응모하기" : "응모하러 가기"}
            </a>
            <button
              type="button"
              className={`btn ${asking ? "btn-primary" : ""} ${applyAnswer || asking ? "col-span-2" : ""}`}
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
