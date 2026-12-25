import Link from "next/link";
import { APK_URL, SITE_URL, sourceHost } from "@/lib/app";
import { prizeEmoji } from "@/lib/categories";
import { daysUntil, formatDate, formatTime, isClosed } from "@/lib/dates";
import { METHODS, PROFILE_LABELS, type CatalogEvent } from "@/lib/types";

/**
 * 앱이 아닌 브라우저(검색·AI 크롤러 포함)에 보여 주는 읽기전용 화면.
 * 이벤트 정보와 출처만 서버에서 그려 색인되게 하고, 실제 응모는 앱에서 하도록 안내한다.
 * 개인 정보를 다루거나 저장하지 않으므로 클라이언트 훅이 없다.
 */

/** 마감이 급한 순서로 정렬한, 아직 열려 있는 이벤트. */
export function openEvents(catalog: CatalogEvent[]): CatalogEvent[] {
  const rank = (event: CatalogEvent) => {
    const days = daysUntil(event.deadline);
    if (days === null) return 10_000;
    return days >= 0 ? days : 20_000 - days;
  };
  return catalog.filter((event) => !isClosed(event)).sort((a, b) => rank(a) - rank(b));
}

function DueLine({ event }: { event: CatalogEvent }) {
  const days = daysUntil(event.deadline);
  const closedToday = days === 0 && isClosed(event);
  let label = "미정";
  if (closedToday) label = "마감";
  else if (days === 0) label = "오늘";
  else if (days !== null) label = days > 0 ? `D-${days}` : "마감";
  const urgent = !closedToday && days !== null && days >= 0 && days <= 1;
  const time = event.deadlineTime ? ` ${formatTime(event.deadlineTime)}` : "";
  return (
    <div className="flex min-w-0 items-center gap-2 text-[13px]">
      <strong className={`shrink-0 rounded-md px-2 py-0.5 font-extrabold whitespace-nowrap ${urgent ? "bg-stamp" : "bg-ink"} text-white`}>
        {label}
      </strong>
      <span className="min-w-0 text-sub">
        응모 마감{event.deadline && ` ${formatDate(event.deadline)}${time}`}
      </span>
    </div>
  );
}

function PrizeLine({ event, className = "" }: { event: CatalogEvent; className?: string }) {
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

/** 비앱 홈: 소개 + 열린 이벤트 목록. */
export function PublicHome({ catalog }: { catalog: CatalogEvent[] }) {
  const events = openEvents(catalog);
  return (
    <>
      <section className="rounded-2xl bg-card p-5 sm:p-7">
        <p className="text-sm font-bold text-stamp">무료 이벤트 모아보기</p>
        <h1 className="mt-2 text-[22px] leading-tight font-extrabold tracking-tight sm:text-2xl">
          공공기관·지자체 무료 이벤트 {events.length}건
        </h1>
        <p className="mt-2 max-w-prose leading-relaxed text-sub">
          공공기관·지자체가 공개한 무료 퀴즈·설문·투표 이벤트를 마감이 급한 순서로 모았어요. 확인하고 동의하면 앱이 응모 폼을
          대신 채워 줘요.
        </p>
        <a href={APK_URL} download className="btn btn-primary mt-4 inline-flex h-11 min-h-0 items-center px-5 text-[15px]">
          앱 받고 응모하기
        </a>
      </section>

      <ul className="mt-4 grid gap-3">
        {events.map((event) => (
          <li key={event.id} className="min-w-0">
            <Link href={`/events/${event.id}`} className="ticket flex items-center gap-3 px-4 py-3.5 sm:px-5">
              <div className="min-w-0 flex-1">
                <DueLine event={event} />
                <PrizeLine event={event} className="mt-2 text-[17px]" />
                {event.announceDate && <p className="mt-0.5 text-sm text-sub">당첨 발표 {formatDate(event.announceDate)}</p>}
                <p className="mt-1.5 truncate text-xs font-semibold text-sub">주최 {event.host}</p>
                <h2 className="mt-0.5 truncate text-sm text-sub">{event.title}</h2>
              </div>
              <svg aria-hidden="true" viewBox="0 0 8 14" className="w-2 shrink-0 text-sub">
                <path d="m1 1 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </Link>
          </li>
        ))}
      </ul>

      <JsonLd data={listData(events)} />
    </>
  );
}

/** 비앱 이벤트 상세: 정보 + 출처 + 앱 응모 안내. */
export function PublicEventDetail({ event }: { event: CatalogEvent }) {
  const host = sourceHost(event.url);
  const tasks = event.tasks.map((task) => (typeof task === "string" ? task : task.text));
  return (
    <>
      <Link href="/" className="link inline-flex min-h-11 items-center text-sm font-semibold text-sub">
        ‹ 이벤트 목록
      </Link>
      <article className="ticket mt-1 px-4 pt-4 pb-5 sm:px-5">
        <DueLine event={event} />
        <PrizeLine event={event} className="mt-3 text-[22px]" />
        {event.announceDate && <p className="mt-1 text-sm text-sub">당첨 발표 {formatDate(event.announceDate)}</p>}
        <h1 className="mt-3 text-[15px] leading-snug font-semibold">{event.title}</h1>
        <p className="mt-0.5 text-sm text-sub">{[event.host, METHODS[event.method]].join(" · ")}</p>
        {host && (
          <a
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            className="link mt-1.5 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-ink"
          >
            <span className="font-normal text-sub">출처</span>
            {host} 공식 페이지에서 보기
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5 fill-none stroke-current stroke-2">
              <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        )}
        <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 rounded-lg bg-ground/60 p-3.5 text-sm">
          <dt className="text-sub">응모 방식</dt>
          <dd className="font-semibold">{METHODS[event.method]}</dd>
          <dt className="text-sub">필요한 정보</dt>
          <dd>{event.fields.length ? event.fields.map((field) => PROFILE_LABELS[field]).join(", ") : "없음"}</dd>
          {tasks.length > 0 && (
            <>
              <dt className="text-sub">직접 할 일</dt>
              <dd>{tasks.join(", ")}</dd>
            </>
          )}
        </dl>
        {event.note && <p className="mt-2.5 text-sm leading-relaxed text-sub">{event.note}</p>}
      </article>
      <a href={APK_URL} download className="btn btn-primary mt-3 flex h-12 items-center justify-center text-base">
        앱에서 응모하기
      </a>
      <p className="mt-3 text-center text-sm text-sub">
        마감·경품·발표일 등 원본 정보는{" "}
        {host ? (
          <a href={event.url} target="_blank" rel="noopener noreferrer" className="link text-ink">
            {host} 공식 페이지
          </a>
        ) : (
          "주최 기관 공식 페이지"
        )}
        에서 확인해 주세요.
      </p>
      <JsonLd data={eventData(event)} />
    </>
  );
}

function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

function eventData(event: CatalogEvent) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    url: `${SITE_URL}/events/${event.id}`,
    ...(event.deadline && { endDate: event.deadline }),
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    organizer: { "@type": "Organization", name: event.host, ...(event.url && { url: event.url }) },
    description: `${event.host}의 무료 ${METHODS[event.method]} 이벤트. 경품: ${event.prize || "미정"}.`,
    isAccessibleForFree: true,
  };
}

function listData(events: CatalogEvent[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "당첨각 무료 이벤트 목록",
    numberOfItems: events.length,
    itemListElement: events.slice(0, 30).map((event, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}/events/${event.id}`,
      name: `${event.host} ${event.title}`,
    })),
  };
}
