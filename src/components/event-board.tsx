"use client";

import Link from "next/link";
import { useState } from "react";
import { daysUntil } from "@/lib/dates";
import { useExtensionConnected } from "@/lib/extension";
import { checkReadiness } from "@/lib/readiness";
import { useProfile, useRecords } from "@/lib/store";
import type { CatalogEvent, EventItem } from "@/lib/types";
import { EventTicket } from "./event-ticket";

const TABS = [
  { id: "todo", label: "응모 전", empty: "지금 응모할 수 있는 이벤트를 모두 확인했어요. 새 이벤트가 올라오면 알려 드릴게요." },
  { id: "applied", label: "발표 기다리는 중", empty: "응모를 마치면 여기에서 발표일을 챙겨 드려요." },
  { id: "done", label: "결과", empty: "당첨과 미당첨 기록이 여기에 모여요." },
] as const;

type TabId = (typeof TABS)[number]["id"];

const tabOf = (event: EventItem): TabId =>
  event.status === "won" || event.status === "lost" ? "done" : event.status;

/** 임박한 순서. 지난 날짜와 날짜 미정은 뒤로 보낸다. */
function urgency(event: EventItem) {
  const days = daysUntil(event.status === "applied" ? event.announceDate : event.deadline);
  if (days === null) return 10_000;
  return days >= 0 ? days : 20_000 - days;
}

function SetupNotice() {
  const profile = useProfile();
  const connected = useExtensionConnected();
  if (profile === undefined || (profile && connected)) return null;
  const step = profile
    ? { text: "컴퓨터 Chrome에 자동 입력을 설치하면 응모까지 대신해 드려요.", href: "/install", cta: "설치 방법" }
    : { text: "이름과 연락처를 한 번 저장하면 응모 폼을 대신 채워 드려요.", href: "/profile", cta: "저장하기" };
  return (
    <div className="mb-6 flex items-center gap-3 rounded-2xl bg-mark px-4 py-3.5">
      <p className="min-w-0 flex-1 text-[15px] font-semibold leading-snug">{step.text}</p>
      <Link href={step.href} className="btn btn-primary shrink-0 px-3.5 text-sm">
        {step.cta}
      </Link>
    </div>
  );
}

export function EventBoard({ catalog }: { catalog: CatalogEvent[] }) {
  const records = useRecords();
  const profile = useProfile();
  const [tab, setTab] = useState<TabId>("todo");
  const [autoOnly, setAutoOnly] = useState(false);

  if (!records || profile === undefined) {
    return <p className="py-16 text-center text-sub">이벤트를 불러오는 중이에요.</p>;
  }

  const events = catalog
    .map((event): EventItem => ({ ...event, status: records[event.id]?.status ?? "todo" }))
    .filter((event) => event.status !== "todo" || (daysUntil(event.deadline) ?? 0) >= 0);
  const inTab = events.filter((event) => tabOf(event) === tab);
  const autoCount = inTab.filter((event) => event.auto).length;
  const visible = inTab.filter((event) => !autoOnly || event.auto).sort((a, b) => urgency(a) - urgency(b));
  const open = events.filter((event) => event.status === "todo");
  const ready = open.filter((event) => ["ready", "check"].includes(checkReadiness(event, profile).level)).length;
  const dueToday = events.filter((event) => event.status === "todo" && daysUntil(event.deadline) === 0).length;

  return (
    <>
      <SetupNotice />
      <h1 className="text-2xl font-extrabold tracking-tight">이벤트</h1>
      <p className="mt-1 text-[15px] text-sub">
        {profile && open.length > 0
          ? `응모 전 ${open.length}건 중 ${ready}건은 내 정보가 모두 준비됐어요.`
          : "주최 측 공고를 확인한 무료 이벤트예요."}
        {dueToday > 0 && <strong className="text-stamp"> 오늘 마감 {dueToday}건</strong>}
      </p>

      {/* 스크롤해도 상태 탭이 위에 붙어 있다. */}
      <div className="sticky top-14 z-10 -mx-4 mt-4 bg-ground/95 px-4 pt-2 pb-3 backdrop-blur">
        <div role="group" aria-label="상태별 보기" className="grid grid-cols-3 gap-1 rounded-xl bg-[#dde2ee] p-1">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => setTab(id)}
              className={`flex min-h-10 items-center justify-center gap-1 rounded-lg px-1 text-sm leading-tight ${
                tab === id ? "bg-card font-bold shadow-sm" : "text-sub"
              }`}
            >
              {label} <span className="tabular-nums">{events.filter((event) => tabOf(event) === id).length}</span>
            </button>
          ))}
        </div>
        {(autoCount > 0 || autoOnly) && (
          <button
            type="button"
            aria-pressed={autoOnly}
            onClick={() => setAutoOnly(!autoOnly)}
            className={`mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold ${
              autoOnly ? "border-ink bg-ink text-white" : "border-line bg-card text-sub"
            }`}
          >
            자동 응모만 보기 <span className="tabular-nums">{autoCount}</span>
          </button>
        )}
      </div>

      {visible.length > 0 ? (
        <ul className="mt-1 grid gap-3">
          {visible.map((event) => (
            <EventTicket key={event.id} event={event} profile={profile} />
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-[#aab1c6] px-5 py-12 text-center text-sub">
          {TABS.find(({ id }) => id === tab)?.empty}
        </p>
      )}
    </>
  );
}
