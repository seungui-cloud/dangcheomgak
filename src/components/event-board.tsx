"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { PRIZE_KINDS, prizeKinds } from "@/lib/categories";
import { canApplyInBulk, hasBulkInputs } from "@/lib/bulk";
import { daysUntil, isClosed } from "@/lib/dates";
import { FIRST_PAGE, NEXT_PAGE, type EventPage } from "@/lib/event-list";
import { useEventPages } from "@/lib/event-pages";
import { changeStatus } from "@/lib/account";
import {
  canBulkApply,
  canBulkWithInputs,
  openAutoApply,
  openBulkApply,
  runnerSupports,
  useIsApp,
  useSubmitted,
  useVersion,
} from "@/lib/extension";
import { usePeople, type Person } from "@/lib/people";
import { checkReadiness } from "@/lib/readiness";
import { useReward } from "@/lib/reward";
import { choosePerson, recordKey, useProfile, useRecords } from "@/lib/store";
import { METHODS, type EventItem, type Method } from "@/lib/types";
import { AnnounceCalendar } from "./announce-calendar";
import { EventCard } from "./event-card";
import { HEADER_SEARCH_ID } from "./site-header";
import { SubmitEvent } from "./report";

const TABS = [
  { id: "todo", label: "응모 전", empty: "지금 응모할 수 있는 이벤트를 모두 확인했어요. 새 이벤트가 올라오면 알려 드릴게요." },
  { id: "applied", label: "응모 완료", empty: "응모를 마친 이벤트가 여기에 모여요. 당첨 발표일도 함께 보여 드려요." },
] as const;

type TabId = (typeof TABS)[number]["id"];

/** 예전에 당첨·미당첨으로 적어 둔 기록도 응모 완료로 본다. */
const tabOf = (event: EventItem): TabId => (event.status === "todo" ? "todo" : "applied");

/** 임박한 순서. 지난 날짜와 날짜 미정은 뒤로 보낸다. */
function urgency(event: EventItem) {
  const days = daysUntil(event.status === "todo" ? event.deadline : event.announceDate);
  if (days === null) return 10_000;
  return days >= 0 ? days : 20_000 - days;
}

/** urgent: 오늘 마감처럼 놓치면 안 되는 분류. 빨갛게 보인다. */
type Choice = { id: string; label: string; test: (event: EventItem) => boolean; urgent?: boolean };

const SOON_DAYS = 3;

/** 응모 방식 줄: 자동 응모, 마감 임박, 퀴즈·설문 등. 경품 줄과 하나씩 함께 고를 수 있다. */
const KIND_CHOICES: Choice[] = [
  { id: "today", label: "오늘 마감", urgent: true, test: (event) => event.status === "todo" && daysUntil(event.deadline) === 0 && !isClosed(event) },
  { id: "auto", label: "자동 응모", test: (event) => Boolean(event.auto) },
  {
    id: "soon",
    label: "마감 임박",
    test: (event) => {
      const days = daysUntil(event.deadline);
      return days !== null && days >= 0 && days <= SOON_DAYS && !isClosed(event);
    },
  },
  ...(Object.keys(METHODS) as Method[]).map((id) => ({
    id,
    label: METHODS[id],
    test: (event: EventItem) => event.method === id,
  })),
];

const PRIZE_CHOICES: Choice[] = PRIZE_KINDS.map(({ id, emoji, label }) => ({
  id,
  label: `${emoji} ${label}`,
  test: (event: EventItem) => prizeKinds(event).includes(id),
}));

/** 제목, 주최, 경품에서 찾는다. 낱말마다 모두 들어 있어야 하고, 띄어쓰기는 따지지 않는다. */
function matchesSearch(event: EventItem, query: string) {
  const squash = (text: string) => text.replace(/\s+/g, "").toLowerCase();
  const target = squash(`${event.title} ${event.host} ${event.prize}`);
  return query
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => target.includes(squash(word)));
}

const noSubscribe = () => () => {};

/** 검색창은 머리글의 '당첨각' 옆에 띄운다. 목록 위 한 줄을 아끼고, 스크롤해도 위에 붙어 있다. */
function HeaderSearch({ query, onChange }: { query: string; onChange: (query: string) => void }) {
  const slot = useSyncExternalStore(
    noSubscribe,
    () => document.getElementById(HEADER_SEARCH_ID),
    () => null,
  );
  if (!slot) return null;
  return createPortal(
    <label className="flex h-10 w-full min-w-0 items-center gap-1.5 rounded-full bg-ground px-3 focus-within:ring-2 focus-within:ring-stamp sm:max-w-72">
      <svg aria-hidden viewBox="0 0 24 24" className="size-[18px] shrink-0 fill-none stroke-sub stroke-2">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" strokeLinecap="round" />
      </svg>
      <span className="sr-only">이벤트 찾기</span>
      <input
        type="search"
        value={query}
        onChange={(event) => onChange(event.target.value)}
        placeholder="기관, 이벤트, 경품 찾기"
        // 바깥 둥근 칸이 초점을 보여 준다. 공통 초점 테두리(globals.css)는 칸 안에 한 번 더 그려져서 끈다.
        style={{ outline: "none" }}
        className="min-w-0 flex-1 bg-transparent py-1.5 text-[15px] placeholder:text-sub"
      />
    </label>,
    slot,
  );
}

/** 내 정보를 아직 저장하지 않았으면 먼저 저장하게 한다. 이 화면은 앱 안에서만 보인다(src/proxy.ts). */
function SetupNotice() {
  const profile = useProfile();
  if (profile !== null) return null;
  const step = { text: "이름과 연락처를 한 번 저장하면 응모 폼을 대신 채워 드려요.", href: "/profile", cta: "저장하기" };
  return (
    <div className="mb-6 flex items-center gap-3 rounded-2xl bg-mark px-4 py-3.5">
      <p className="min-w-0 flex-1 text-[15px] font-semibold leading-snug">{step.text}</p>
      <Link href={step.href} className="btn btn-primary shrink-0 px-3.5 text-sm">
        {step.cta}
      </Link>
    </div>
  );
}

/** 응모 기록에 있는 이벤트 id(함께 응모할 사람 것까지). 마감이 지난 이벤트는 이걸로 따로 받는다. */
function recordedIds(records: Record<string, { status: string }> | null | undefined) {
  if (!records) return [];
  const ids = Object.entries(records)
    .filter(([, record]) => record.status !== "todo")
    .map(([key]) => key.split(":")[0]);
  return [...new Set(ids)];
}

/**
 * 앱의 이벤트 목록. 마감이 가까운 이벤트 FIRST_PAGE개는 화면에 담겨 오고, 나머지는 뒤에서 나눠 받는다(useEventPages).
 * 카드도 한 번에 다 그리지 않고, 끝까지 내리면 NEXT_PAGE개씩 더 보여 준다.
 */
export function EventBoard({ first }: { first: EventPage }) {
  const records = useRecords();
  const loaded = usePeople();
  const { events: catalog, openDone, recordsDone, failed, retry } = useEventPages(first, recordedIds(records));
  const [tab, setTab] = useState<TabId>("todo");
  const [kind, setKind] = useState<string | null>(null);
  const [prize, setPrize] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [announceOn, setAnnounceOn] = useState<string | null>(null);
  const [limit, setLimit] = useState(FIRST_PAGE);
  // 탭·분류·검색을 바꾸면 처음 FIRST_PAGE개부터 다시 보여 준다.
  const view = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setLimit(FIRST_PAGE);
  };

  if (!records || !loaded) {
    return <p className="py-16 text-center text-sub">이벤트를 불러오는 중이에요.</p>;
  }

  // 고른 사람 기준으로 응모 전·응모 완료를 나눈다.
  const { people, current } = loaded;
  const events = catalog
    .map((event): EventItem => ({ ...event, status: records[recordKey(event.id, current.id)]?.status ?? "todo" }))
    .filter((event) => event.status !== "todo" || !isClosed(event));
  const inTab = events.filter((event) => tabOf(event) === tab && matchesSearch(event, query.trim()));
  const activeKind = KIND_CHOICES.find(({ id }) => id === kind);
  const activePrize = PRIZE_CHOICES.find(({ id }) => id === prize);
  const byKind = inTab.filter((event) => !activeKind || activeKind.test(event));
  const byPrize = inTab.filter((event) => !activePrize || activePrize.test(event));
  const filtered = byKind.filter((event) => !activePrize || activePrize.test(event));
  const pickedDay = tab === "applied" ? announceOn : null;
  const visible = filtered
    .filter((event) => !pickedDay || event.announceDate === pickedDay)
    .sort((a, b) => urgency(a) - urgency(b));
  const filtering = Boolean(query.trim() || activeKind || activePrize || pickedDay);
  // 지금 탭에 들어올 이벤트를 아직 받는 중인지. 응모 전은 나머지 쪽, 응모 완료는 기록에 있는 지난 이벤트까지 받아야 다 온다.
  const loading = tab === "todo" ? !openDone : !recordsDone;

  return (
    <>
      <SetupNotice />
      <h1 className="sr-only">이벤트</h1>
      {people.length > 1 && <PersonSwitch people={people} current={current} />}
      <SubmittedCheck events={events} person={current} />
      {openDone && <BulkApply events={events} person={current} />}

      <HeaderSearch query={query} onChange={view(setQuery)} />

      {/* 스크롤해도 상태 탭이 위에 붙어 있다. */}
      <div className="sticky top-14 z-10 -mx-4 bg-ground/95 px-4 pt-2 pb-3 backdrop-blur">
        <div role="group" aria-label="상태별 보기" className="grid grid-cols-2 gap-1 rounded-xl bg-[#dde2ee] p-1">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => view(setTab)(id)}
              className={`flex min-h-10 items-center justify-center gap-1 rounded-lg px-1 text-sm leading-tight ${
                tab === id ? "bg-card font-bold shadow-sm" : "text-sub"
              }`}
            >
              {label}{" "}
              <span className="tabular-nums">
                {(id === "todo" ? openDone : recordsDone) ? events.filter((event) => tabOf(event) === id).length : "…"}
              </span>
            </button>
          ))}
        </div>
      </div>
      <ChoiceRow label="방식" events={byPrize} choices={KIND_CHOICES} value={kind} onChange={view(setKind)} />
      <ChoiceRow label="경품" events={byKind} choices={PRIZE_CHOICES} value={prize} onChange={view(setPrize)} />
      {tab === "applied" && filtered.length > 0 && (
        <AnnounceCalendar events={filtered} selected={announceOn} onSelect={view(setAnnounceOn)} />
      )}

      {visible.length > 0 ? (
        <ul className="mt-4 grid gap-3">
          {visible.slice(0, limit).map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </ul>
      ) : loading ? null : (
        <p className="mt-4 rounded-xl border border-dashed border-[#aab1c6] px-5 py-12 text-center text-sub">
          {filtering
            ? "조건에 맞는 이벤트가 없어요. 검색어나 분류를 바꿔 보세요."
            : TABS.find(({ id }) => id === tab)?.empty}
        </p>
      )}
      {visible.length > limit && <ShowMore onMore={() => setLimit((count) => count + NEXT_PAGE)} />}
      {loading && <p className="mt-4 py-6 text-center text-sm text-sub">이벤트를 더 불러오는 중이에요.</p>}
      {failed && !loading && (
        <div className="mt-4 rounded-xl bg-card px-5 py-5 text-center">
          <p className="text-[15px] leading-relaxed">
            이벤트를 다 불러오지 못했어요.
            <br />
            인터넷 연결을 확인해 주세요.
          </p>
          <button type="button" onClick={retry} className="btn btn-primary mt-3 px-4 text-sm">
            다시 불러오기
          </button>
        </div>
      )}
      {tab === "todo" && <SubmitEvent />}
    </>
  );
}

/** 목록 끝에 닿으면 카드를 더 보여 준다. 화면에 닿는 걸 못 알아채는 경우를 위해 누를 수도 있다. */
function ShowMore({ onMore }: { onMore: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const latest = useRef(onMore);
  useEffect(() => {
    latest.current = onMore;
  });
  useEffect(() => {
    const button = ref.current;
    if (!button) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && latest.current(), { rootMargin: "600px" });
    observer.observe(button);
    return () => observer.disconnect();
  }, []);
  return (
    <button ref={ref} type="button" onClick={onMore} className="btn mt-3 w-full text-sm text-sub">
      이벤트 더 보기
    </button>
  );
}

/**
 * 자동 응모할 수 있는 이벤트를 한 번에 응모한다(앱 전용). 고른 사람 기준으로, 다음을 모두 갖춘 이벤트만 넣는다.
 * - 아직 응모하지 않았고 마감 전
 * - 채우고 멈추기가 아님. 직접 답할 칸이 있는 이벤트는 BULK_INPUT_VERSION 앱부터 넣는다(확인 화면에서 그 칸을 받는다).
 * - 저장한 정보로 응모할 수 있음(필요한 정보가 다 있고 대상 조건도 맞음)
 * - 이 앱 버전의 실행기로 처리할 수 있음
 * 앱의 확인 화면이 목록과 동의를 한 번에 보여 주고, 이미 제출한 것은 한 번 더 뺀다.
 */
function BulkApply({ events, person }: { events: EventItem[]; person: Person }) {
  const isApp = useIsApp();
  const version = useVersion();
  if (!canBulkApply(version, isApp) || !person.profile) return null;
  const withInputs = canBulkWithInputs(version);
  const picked = events.filter(
    (event) =>
      event.status === "todo" &&
      !isClosed(event) &&
      canApplyInBulk(event.auto, withInputs) &&
      runnerSupports(version, event.auto) &&
      checkReadiness(event, person.profile).level === "ready",
  );
  if (picked.length === 0) return <RewardNote />;
  const typing = picked.filter((event) => hasBulkInputs(event.auto)).length;
  return (
    <div className="mb-2">
      <button
        type="button"
        className="btn btn-primary h-12 w-full text-base"
        onClick={() => openBulkApply(picked.map((event) => event.id), person.id)}
      >
        미응모 {picked.length}건 자동 응모하기
      </button>
      {typing > 0 && <p className="mt-1.5 text-center text-sm text-sub">✍️ {typing}건은 응모 전에 직접 답할 칸이 있어요</p>}
      <RewardNote />
    </div>
  );
}

/**
 * 앱이 제출까지 했지만 접수 안내를 확인하지 못해 '응모 전'에 남은 이벤트(고른 사람 기준, 마감 전).
 * 이벤트 페이지에서 접수됐는지 보고 '접수됐어요'(응모 완료로 옮김)나 '다시 응모하기'를 고르게 한다.
 */
function SubmittedCheck({ events, person }: { events: EventItem[]; person: Person }) {
  const submitted = useSubmitted();
  const version = useVersion();
  const waiting = events.filter(
    (event) => event.status === "todo" && !isClosed(event) && submitted.includes(recordKey(event.id, person.id)),
  );
  if (waiting.length === 0) return null;
  return (
    <section className="mb-3 min-w-0 rounded-2xl border border-[#f3d58a] bg-[#fff8e1] px-4 py-4">
      <h2 className="font-bold">📮 제출했는데 접수를 확인하지 못했어요 ({waiting.length}건)</h2>
      <p className="mt-1 text-sm text-sub">
        이벤트 페이지에서 접수됐는지 보고 골라 주세요.
        <br />
        접수됐다면 응모 완료로 옮겨요.
      </p>
      <ul className="mt-3 grid grid-cols-1 gap-2">
        {waiting.map((event) => (
          <li key={event.id} className="min-w-0 rounded-xl bg-card px-3.5 py-3">
            <Link href={`/events/${event.id}`} className="block min-w-0">
              <strong className="block truncate text-[15px]">{event.title}</strong>
              <span className="block truncate text-sm text-sub">{event.prize}</span>
            </Link>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                className="btn btn-primary h-10 text-sm"
                onClick={() => changeStatus(recordKey(event.id, person.id), "applied")}
              >
                접수됐어요
              </button>
              <button
                type="button"
                className="btn h-10 text-sm"
                onClick={() => openAutoApply(event.id, person.id, version)}
              >
                다시 응모하기
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 이벤트 제보 보상으로 광고 없이 쓰는 기간이면 마지막 날을 알려 준다. */
function RewardNote() {
  const { lastDay } = useReward(useIsApp());
  if (!lastDay) return null;
  return <p className="mt-1.5 text-center text-sm font-semibold">🎁 제보 보상: {lastDay}까지 광고 없이 응모해요</p>;
}

/** 메인에서 누구 기준으로 볼지 고른다. 함께 응모할 사람이 있을 때만 보인다. */
function PersonSwitch({ people, current }: { people: Person[]; current: Person }) {
  return (
    <div role="group" aria-label="누구로 볼까요" className="-mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none]">
      {people.map((person) => (
        <button
          key={person.id}
          type="button"
          aria-pressed={person.id === current.id}
          onClick={() => choosePerson(person.id)}
          className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm font-bold whitespace-nowrap ${
            person.id === current.id ? "border-ink bg-ink text-white" : "border-line bg-card text-sub"
          }`}
        >
          {person.label}
          {person.profile?.name && <span className="ml-1 font-normal opacity-80">{person.profile.name}</span>}
        </button>
      ))}
    </div>
  );
}

/** 가로로 넘기는 분류 한 줄. 이벤트가 있는 분류만 보이고, 다시 누르면 풀린다. */
function ChoiceRow({
  label,
  events,
  choices,
  value,
  onChange,
}: {
  label: string;
  events: EventItem[];
  choices: Choice[];
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const shown = choices
    .map((choice) => ({ ...choice, count: events.filter(choice.test).length }))
    .filter((choice) => choice.count > 0 || choice.id === value);
  if (shown.length === 0) return null;
  return (
    <div role="group" aria-label={label} className="-mx-4 mt-2 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none]">
      <FilterChip label={`모든 ${label}`} count={events.length} on={value === null} onClick={() => onChange(null)} />
      {shown.map((choice) => (
        <FilterChip
          key={choice.id}
          label={choice.label}
          count={choice.count}
          urgent={choice.urgent}
          on={choice.id === value}
          onClick={() => onChange(choice.id === value ? null : choice.id)}
        />
      ))}
    </div>
  );
}

function FilterChip({
  label,
  count,
  on,
  urgent = false,
  onClick,
}: {
  label: string;
  count: number;
  on: boolean;
  urgent?: boolean;
  onClick: () => void;
}) {
  const tone = urgent
    ? on
      ? "border-stamp bg-stamp text-white"
      : "border-stamp/40 bg-card text-stamp"
    : on
      ? "border-ink bg-ink text-white"
      : "border-line bg-card text-sub";
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full border px-3 text-sm font-semibold whitespace-nowrap ${
        tone
      }`}
    >
      {label} <span className="tabular-nums font-normal">{count}</span>
    </button>
  );
}
