/** 제보 종류. 서버(api/reports)와 화면이 함께 쓴다. */
export const REPORT_KINDS = {
  "event-problem": "이벤트 문제",
  "event-submit": "이벤트 제보",
  "apply-failure": "자동 응모 실패",
} as const;

export type ReportKind = keyof typeof REPORT_KINDS;

/** 앱이 휴대폰마다 한 번 만드는 무작위 제보 번호(UUID). 이름·연락처와 이어지지 않는다. */
export const REPORTER = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * 이벤트 제보를 등록하면 주는 광고 없는 기간(일). 한국 시간 자정에 끝난다(오늘 받으면 3일 뒤 밤 12시까지).
 * 이미 기간 중이면 그 뒤로 늘리고, 남은 기간은 REWARD_MAX_DAYS일을 넘지 않는다.
 */
export const REWARD_DAYS = 3;
export const REWARD_MAX_DAYS = 30;

/** 보상이 끝나는 때(자정, 그 순간은 빠진다)를 "12월 26일(토)"처럼 마지막 날로 보여 준다. */
export const rewardEndLabel = (until: string) =>
  new Date(new Date(until).getTime() - 1).toLocaleDateString("ko-KR", {
    timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "short",
  }).replace(/\s*\((.)\)$/, "($1)");

/** 이벤트 상세에서 고르는 문제. 하나를 누르면 바로 보낸다. other만 글을 적는다. */
export const EVENT_PROBLEMS = [
  { id: "closed", emoji: "⏰", label: "마감됐어요" },
  { id: "broken", emoji: "🔗", label: "페이지가 안 열려요" },
  { id: "auto-fail", emoji: "🤖", label: "자동 응모가 안 돼요" },
  { id: "wrong-answer", emoji: "❌", label: "정답이 틀려요" },
  { id: "wrong-info", emoji: "📅", label: "경품·날짜가 달라요" },
  { id: "other", emoji: "✏️", label: "다른 문제" },
] as const;

export type Report = {
  id: string;
  kind: ReportKind;
  eventId: string | null;
  reason: string | null;
  body: string | null;
  url: string | null;
  log: unknown;
  appVersion: string | null;
  device: string | null;
  status: "open" | "done";
  createdAt: string;
  /** 앱에서 보낸 이벤트 제보라 보상을 줄 수 있는지 */
  rewardable: boolean;
  /** 보상을 줬으면 광고 없는 기간이 끝나는 때 */
  rewardUntil: string | null;
};

/** 제보를 보낸다. 같은 이벤트가 이미 있으면 duplicate에 그 제목이 온다. */
export async function sendReport(report: {
  kind: ReportKind;
  eventId?: string;
  reason?: string;
  body?: string;
  url?: string;
  reporter?: string;
}): Promise<{ ok: true; duplicate?: string } | { ok: false; error: string }> {
  try {
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(report),
    });
    const body = (await response.json().catch(() => ({}))) as { error?: string; duplicate?: string };
    if (!response.ok) return { ok: false, error: body.error ?? "잠시 뒤에 다시 보내 주세요." };
    return { ok: true, duplicate: body.duplicate };
  } catch {
    return { ok: false, error: "인터넷 연결을 확인하고 다시 보내 주세요." };
  }
}
