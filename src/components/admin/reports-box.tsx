"use client";

import { useCallback, useEffect, useState } from "react";
import { EVENT_PROBLEMS, REPORT_KINDS, REWARD_DAYS, rewardEndLabel, type Report } from "@/lib/reports";
import type { CatalogEvent } from "@/lib/types";

const KIND_STYLE: Record<Report["kind"], string> = {
  "event-problem": "bg-[#fde2dd] text-stamp",
  "event-submit": "bg-mark",
  "apply-failure": "bg-[#e3e7f5] text-ink",
};

const reasonLabel = (reason: string | null) => {
  const found = EVENT_PROBLEMS.find(({ id }) => id === reason);
  return found ? `${found.emoji} ${found.label}` : reason;
};

const when = (iso: string) =>
  new Date(iso).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" });

/** 관리 화면 맨 위: 이용자 제보. 처리하면 '처리 완료'로 넘긴다. 새 이벤트 제보는 바로 새 이벤트로 만들 수 있다. */
export function ReportsBox({
  events,
  onOpenEvent,
  onCreateFromUrl,
}: {
  events: CatalogEvent[];
  onOpenEvent: (event: CatalogEvent) => void;
  onCreateFromUrl: (url: string) => void;
}) {
  const [reports, setReports] = useState<Report[] | null>(null);
  const [error, setError] = useState("");
  const [showDone, setShowDone] = useState(false);
  // 보상은 되돌릴 수 없어 한 번 더 누르게 한다. 누른 제보의 id
  const [asking, setAsking] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/reports", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? `응답 ${response.status}`);
      setReports(body.reports as Report[]);
    } catch (problem) {
      setError(`제보를 불러오지 못했어요: ${(problem as Error).message}`);
    }
  }, []);
  useEffect(() => {
    // 처음 한 번 서버에서 제보를 받아 온다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function mark(report: Report, status: Report["status"]) {
    setReports((list) => list?.map((item) => (item.id === report.id ? { ...item, status } : item)) ?? null);
    const response = await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: report.id, status }),
    });
    if (!response.ok) {
      setError("바꾸지 못했어요. 새로 고침해 주세요.");
      load();
    }
  }

  async function reward(report: Report) {
    setAsking(null);
    const response = await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: report.id, reward: true }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) return setNotice(body.error ?? "보상을 주지 못했어요.");
    setNotice(
      `🎁 ${rewardEndLabel(body.rewardUntil)}까지 광고 없이 쓰게 했어요.${body.capped ? " (최대 기간이라 더 늘지 않았어요)" : ""} 앱이 다음에 열릴 때 알려 줘요.`,
    );
    setReports((list) => list?.map((item) => (item.id === report.id ? { ...item, status: "done", rewardUntil: body.rewardUntil } : item)) ?? null);
  }

  if (error) return <p className="mt-4 font-semibold text-stamp">{error}</p>;
  if (!reports) return null;
  const open = reports.filter(({ status }) => status === "open");
  const done = reports.filter(({ status }) => status === "done");
  const shown = showDone ? done : open;

  return (
    <section className="mt-4 rounded-2xl bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold">
          제보 <span className={open.length > 0 ? "text-stamp" : "text-sub"}>{open.length}</span>
        </h2>
        <button type="button" className="link min-h-9 text-sm text-sub" onClick={() => setShowDone(!showDone)}>
          {showDone ? "처리할 제보 보기" : `처리한 제보 ${done.length}건 보기`}
        </button>
      </div>
      {notice && <p className="mt-2 rounded-xl bg-mark px-3 py-2 text-sm font-semibold">{notice}</p>}
      {shown.length === 0 ? (
        <p className="mt-2 text-sm text-sub">{showDone ? "처리한 제보가 없어요." : "새 제보가 없어요."}</p>
      ) : (
        <ul className="mt-3 grid gap-2">
          {shown.map((report) => {
            const event = events.find(({ id }) => id === report.eventId);
            return (
              <li key={report.id} className="rounded-xl bg-ground p-3.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${KIND_STYLE[report.kind]}`}>
                    {REPORT_KINDS[report.kind]}
                  </span>
                  {report.reason && <span className="font-semibold">{reasonLabel(report.reason)}</span>}
                  <span className="text-sub">
                    {when(report.createdAt)}
                    {report.appVersion && ` · 앱 ${report.appVersion}`}
                    {report.device && ` · ${report.device}`}
                  </span>
                </div>
                {event && (
                  <button type="button" className="link mt-1.5 block text-left font-bold" onClick={() => onOpenEvent(event)}>
                    {event.title}
                  </button>
                )}
                {!event && report.eventId && <p className="mt-1.5 font-mono text-sm">{report.eventId}</p>}
                {report.body && <p className="mt-1.5 whitespace-pre-wrap">{report.body}</p>}
                {report.url && (
                  <a href={report.url} target="_blank" rel="noopener noreferrer" className="link mt-1.5 block text-sm break-all">
                    {report.url}
                  </a>
                )}
                {report.log != null && (
                  <details className="mt-1.5">
                    <summary className="cursor-pointer text-sm text-sub">실패 기록 보기</summary>
                    <pre className="mt-1 max-h-60 overflow-auto rounded-lg bg-card p-2 text-xs whitespace-pre-wrap">
                      {JSON.stringify(report.log, null, 2)}
                    </pre>
                  </details>
                )}
                {report.rewardUntil && (
                  <p className="mt-1.5 text-sm font-semibold">🎁 보상함: {rewardEndLabel(report.rewardUntil)}까지 광고 없이</p>
                )}
                {asking === report.id ? (
                  <div className="mt-2.5 rounded-xl bg-card p-3">
                    <p className="text-sm font-semibold">
                      이 휴대폰에 광고 없는 {REWARD_DAYS}일을 줄까요? 이벤트를 실제로 등록했을 때만 주세요. 되돌릴 수 없어요.
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button type="button" className="btn btn-primary h-10 min-h-0 px-3.5 text-sm" onClick={() => reward(report)}>
                        🎁 보상 주기
                      </button>
                      <button type="button" className="btn h-10 min-h-0 px-3.5 text-sm" onClick={() => setAsking(null)}>
                        취소
                      </button>
                    </div>
                  </div>
                ) : (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {report.kind === "event-submit" && report.url && report.status === "open" && (
                    <button type="button" className="btn btn-primary h-10 min-h-0 px-3.5 text-sm" onClick={() => onCreateFromUrl(report.url!)}>
                      이벤트로 만들기
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn h-10 min-h-0 px-3.5 text-sm"
                    onClick={() => mark(report, report.status === "open" ? "done" : "open")}
                  >
                    {report.status === "open" ? "처리 완료" : "다시 열기"}
                  </button>
                  {report.rewardable && !report.rewardUntil && (
                    <button type="button" className="btn h-10 min-h-0 px-3.5 text-sm" onClick={() => setAsking(report.id)}>
                      🎁 등록했어요 · 보상 주기
                    </button>
                  )}
                </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
