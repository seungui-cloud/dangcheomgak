"use client";

import { useEffect, useMemo, useState } from "react";
import { newEvent, today, type AdminEventList, type EventSource } from "@/lib/admin-draft";
import { daysUntil } from "@/lib/dates";
import type { CatalogEvent } from "@/lib/types";
import { EventEditor } from "./event-editor";
import { ReportsBox } from "./reports-box";

type Me = { ready: boolean; loggedIn: boolean; admin: boolean; kakaoId?: string };

const SOURCE_BADGE: Record<EventSource, string> = { code: "코드", db: "DB", admin: "관리 화면" };

/** 관리 화면: 관리자 카카오 계정으로 로그인하면 이벤트를 고치고 새로 올린다. */
export function AdminPanel() {
  const [me, setMe] = useState<Me | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/admin/me", { cache: "no-store" })
      .then((response) => response.json() as Promise<Me>)
      .then(setMe, () => setFailed(true));
  }, []);

  if (failed) return <Notice>서버에 연결하지 못했어요. 새로 고침해 주세요.</Notice>;
  if (!me) return <p className="mt-6 text-sub">확인하고 있어요…</p>;
  if (!me.ready) return <Notice>DB가 설정되지 않아 관리 화면을 쓸 수 없어요.</Notice>;
  if (!me.loggedIn)
    return (
      <div className="mt-6 rounded-xl bg-card p-5">
        <p>관리자 카카오 계정으로 로그인해 주세요.</p>
        {/* 인증 시작 요청이라 Link의 미리 불러오기를 쓰지 않는다. */}
        <a
          href="/api/auth/kakao?to=admin"
          className="mt-4 flex h-[52px] items-center justify-center rounded-xl bg-[#fee500] font-semibold text-black/85 hover:bg-[#f5dc00]"
        >
          카카오 로그인
        </a>
      </div>
    );
  if (!me.admin)
    return (
      <Notice>
        이 계정은 관리자가 아니에요. 관리자로 쓰려면 Vercel 환경 변수 <code className="font-mono">ADMIN_KAKAO_IDS</code>에 이 계정의
        카카오 회원번호 <strong className="font-mono">{me.kakaoId}</strong>를 넣고 다시 배포해 주세요.
      </Notice>
    );
  return <EventAdmin />;
}

function Notice({ children }: { children: React.ReactNode }) {
  return <p className="mt-6 rounded-xl bg-card p-5 leading-relaxed">{children}</p>;
}

function EventAdmin() {
  const [list, setList] = useState<AdminEventList | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<{ event: CatalogEvent; isNew: boolean } | null>(null);
  const [search, setSearch] = useState("");
  const [showPast, setShowPast] = useState(false);
  const [saved, setSaved] = useState("");

  async function load() {
    setError("");
    try {
      const response = await fetch("/api/admin/events", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? `응답 ${response.status}`);
      setList(body as AdminEventList);
    } catch (problem) {
      setError(`이벤트를 불러오지 못했어요: ${(problem as Error).message}`);
    }
  }
  useEffect(() => {
    // 처음 한 번 서버에서 목록을 받아 온다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, []);

  const takenIds = useMemo(() => new Set(list?.events.map(({ id }) => id)), [list]);
  const shown = useMemo(() => {
    if (!list) return [];
    const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return list.events
      .filter((event) => showPast || !event.deadline || (daysUntil(event.deadline) ?? 0) >= 0)
      .filter((event) => {
        const haystack = `${event.title} ${event.host} ${event.id}`.toLowerCase();
        return words.every((word) => haystack.includes(word));
      })
      .sort((a, b) => (b.deadline || "9999").localeCompare(a.deadline || "9999"));
  }, [list, search, showPast]);

  if (editing)
    return (
      <EventEditor
        key={editing.event.id || "new"}
        initial={editing.event}
        isNew={editing.isNew}
        source={list?.meta[editing.event.id]?.source}
        takenIds={takenIds}
        onClose={() => setEditing(null)}
        onSaved={(event) => {
          setSaved(`저장했어요: '${event.title}'. 사이트와 앱에 바로 반영돼요.`);
          setEditing(null);
          load();
        }}
      />
    );

  return (
    <div className="mt-4">
      {saved && (
        <p role="status" className="mb-4 rounded-xl bg-mark p-4 font-semibold">
          {saved}
        </p>
      )}
      {error && (
        <p role="alert" className="mb-4 font-semibold text-stamp">
          {error}
        </p>
      )}
      <ReportsBox
        events={list?.events ?? []}
        onOpenEvent={(event) => setEditing({ event, isNew: false })}
        onCreateFromUrl={(url) => setEditing({ event: { ...newEvent(), url }, isNew: true })}
      />
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-primary" onClick={() => setEditing({ event: newEvent(), isNew: true })}>
          + 새 이벤트
        </button>
        <label className="sr-only" htmlFor="admin-search">
          이벤트 찾기
        </label>
        <input
          id="admin-search"
          type="search"
          className="field h-11 min-w-0 flex-1"
          placeholder="제목, 주최, id로 찾기"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <label className="mt-2 inline-flex min-h-9 items-center gap-2 text-sm">
        <input type="checkbox" className="size-4" checked={showPast} onChange={(event) => setShowPast(event.target.checked)} />
        마감 지난 이벤트도 보기
      </label>

      {!list ? (
        <p className="mt-4 text-sub">불러오고 있어요…</p>
      ) : (
        <>
          <p className="mt-3 text-sm text-sub">
            {shown.length}개 (전체 {list.events.length}개, 오늘 {today()})
          </p>
          <ul className="mt-2 grid gap-2">
            {shown.map((event) => {
              const source = list.meta[event.id]?.source ?? "code";
              const days = daysUntil(event.deadline);
              return (
                <li key={event.id}>
                  <button
                    type="button"
                    className="w-full rounded-xl bg-card p-4 text-left hover:ring-2 hover:ring-line"
                    onClick={() => setEditing({ event, isNew: false })}
                  >
                    <span className="block font-bold">{event.title}</span>
                    <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-sub">
                      <span>{event.host}</span>
                      <span>
                        {event.deadline ? `마감 ${event.deadline}${days !== null && days < 0 ? " (지남)" : ""}` : "마감 없음"}
                      </span>
                      <span className={event.auto ? "font-semibold text-ok" : ""}>{event.auto ? "자동 응모" : "직접 응모"}</span>
                      <span>{SOURCE_BADGE[source]}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="link mt-1 ml-1 text-xs text-sub"
                    onClick={() =>
                      setEditing({ event: structuredClone(event), isNew: true })
                    }
                  >
                    복제해서 새로 만들기
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
