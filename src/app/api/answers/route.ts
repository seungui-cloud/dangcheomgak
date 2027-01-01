import type { NextRequest } from "next/server";
import { getCatalog } from "@/server/catalog";
import { claim, HOLD_MINUTES, usedCounts } from "@/server/answer-claims";
import { hasDatabase } from "@/server/db";

/** 한 번에 받을 수 있는 칸 수. 한 번에 응모 확인 화면이 이벤트 수십 건을 한꺼번에 묻는다. */
const MAX_QUESTIONS = 200;
/** 앱이 처음 쓸 때 만든 무작위 번호 */
const CLAIMANT = /^[A-Za-z0-9-]{8,64}$/;
/** 응모하는 사람: 나는 me, 함께 응모할 사람은 그 사람의 무작위 id */
const PERSON = /^[A-Za-z0-9_-]{1,64}$/;

type Request = { eventId?: unknown; questionIds?: unknown; person?: unknown };

/**
 * 답변 모음에서 글을 하나씩 나눠 준다. 같은 사람(claimant)이 다시 물으면 전에 받은 글을 그대로 준다.
 * 칸마다 선착순으로 다음 번호를 주고, 모음을 다 쓰면 그 칸은 빼고 돌려준다(앱이 직접 적게 한다).
 * 받는 것: { claimant, requests: [{ eventId, questionIds, person }], hold }. hold(1.1.0 앱부터)면 1시간만 잡아 두고 제출할 때 확정한다(/api/answers/settle).
 * 그 전 앱은 받는 즉시 확정한다. 돌려주는 것: { answers: { 이벤트 id: { 칸 id: 글 } } }
 * 이름·연락처는 받지 않는다. 같은 휴대폰에서 같은 사람으로 다시 열면 같은 글이 온다.
 */
export async function POST(request: NextRequest) {
  if (!hasDatabase()) return Response.json({ answers: {} });
  const body = (await request.json().catch(() => null)) as { claimant?: unknown; requests?: unknown; hold?: unknown } | null;
  const claimant = body?.claimant;
  if (typeof claimant !== "string" || !CLAIMANT.test(claimant) || !Array.isArray(body?.requests))
    return Response.json({ error: "요청 형식이 맞지 않아요." }, { status: 400 });

  const catalog = new Map((await getCatalog()).map((event) => [event.id, event]));
  const wanted: { eventId: string; questionId: string; who: string; pool: string[] }[] = [];
  for (const item of body.requests as Request[]) {
    const event = typeof item?.eventId === "string" ? catalog.get(item.eventId) : undefined;
    if (!event?.auto || !Array.isArray(item.questionIds) || typeof item.person !== "string" || !PERSON.test(item.person)) continue;
    const who = `${claimant}:${item.person}`;
    for (const questionId of item.questionIds) {
      const pool = event.auto.questions.find((question) => question.id === questionId)?.pool;
      if (pool?.length && !wanted.some((want) => want.eventId === event.id && want.questionId === questionId))
        wanted.push({ eventId: event.id, questionId, who, pool });
    }
  }
  if (wanted.length > MAX_QUESTIONS) return Response.json({ error: "한 번에 너무 많이 물었어요." }, { status: 400 });

  const answers: Record<string, Record<string, string>> = {};
  for (const { eventId, questionId, who, pool } of wanted) {
    const slot = await claim(eventId, questionId, who, pool.length, body.hold === true);
    if (slot === null) continue;
    (answers[eventId] ??= {})[questionId] = pool[slot];
  }
  return Response.json({ answers, holdMinutes: body.hold === true ? HOLD_MINUTES : null }, { headers: { "cache-control": "no-store" } });
}

/** 남은 자리를 한 번에 물을 수 있는 이벤트 수 */
const MAX_IDS = 100;

/**
 * 답변 모음이 몇 자리 남았는지. ?ids=a,b,c → { left: { 이벤트 id: { left, size } } }
 * 칸이 여러 개면 가장 적게 남은 칸 기준. 답변 모음이 없는 이벤트는 빠진다. 1분 동안 캐시해 조금 늦게 바뀔 수 있다.
 * 잡아 둔 자리(1시간)와 제출해 확정한 자리를 뺀다(src/server/answer-claims.ts).
 */
export async function GET(request: NextRequest) {
  const ids = [...new Set((request.nextUrl.searchParams.get("ids") ?? "").split(",").filter(Boolean))].slice(0, MAX_IDS);
  const catalog = new Map((await getCatalog()).map((event) => [event.id, event]));
  const pools = ids.flatMap((id) =>
    (catalog.get(id)?.auto?.questions ?? [])
      .filter((question) => (question.pool?.length ?? 0) > 0)
      .map((question) => ({ eventId: id, questionId: question.id, size: question.pool!.length })),
  );
  const used = pools.length > 0 && hasDatabase() ? await usedCounts([...new Set(pools.map(({ eventId }) => eventId))]) : new Map<string, number>();
  const left: Record<string, { left: number; size: number }> = {};
  for (const { eventId, questionId, size } of pools) {
    const rest = Math.max(0, size - (used.get(`${eventId}\n${questionId}`) ?? 0));
    if (!left[eventId] || rest < left[eventId].left) left[eventId] = { left: rest, size };
  }
  return Response.json({ left }, { headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=60" } });
}
