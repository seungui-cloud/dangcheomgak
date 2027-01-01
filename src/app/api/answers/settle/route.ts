import type { NextRequest } from "next/server";
import { settle } from "@/server/answer-claims";
import { getCatalog } from "@/server/catalog";
import { hasDatabase } from "@/server/db";

const CLAIMANT = /^[A-Za-z0-9-]{8,64}$/;
const PERSON = /^[A-Za-z0-9_-]{1,64}$/;
/** 한 번에 알릴 수 있는 칸 수 */
const MAX_QUESTIONS = 200;

type Item = { eventId?: unknown; person?: unknown; answers?: unknown };

/**
 * 제출 직전에 앱이 답변 모음 칸에 넣은 글을 알린다(1.1.0 앱부터). 받은 글 그대로면 그 자리를 확정하고,
 * 고쳐 썼거나 비웠으면(null) 자리를 돌려준다. 잡아 둔 1시간이 지나 그 글이 다른 사람에게 갔으면 taken에 담아 돌려준다.
 * 받는 것: { claimant, items: [{ eventId, person, answers: { 칸 id: 글 | null } }] }. 돌려주는 것: { taken: { 이벤트 id: [칸 id] } }
 */
export async function POST(request: NextRequest) {
  if (!hasDatabase()) return Response.json({ taken: {} });
  const body = (await request.json().catch(() => null)) as { claimant?: unknown; items?: unknown } | null;
  const claimant = body?.claimant;
  if (typeof claimant !== "string" || !CLAIMANT.test(claimant) || !Array.isArray(body?.items))
    return Response.json({ error: "요청 형식이 맞지 않아요." }, { status: 400 });

  const catalog = new Map((await getCatalog()).map((event) => [event.id, event]));
  const work: { eventId: string; questionId: string; who: string; pool: string[]; text: string | null }[] = [];
  for (const item of body.items as Item[]) {
    const event = typeof item?.eventId === "string" ? catalog.get(item.eventId) : undefined;
    if (!event?.auto || typeof item.person !== "string" || !PERSON.test(item.person) || typeof item.answers !== "object" || !item.answers)
      continue;
    for (const [questionId, text] of Object.entries(item.answers as Record<string, unknown>)) {
      const pool = event.auto.questions.find((question) => question.id === questionId)?.pool;
      if (pool?.length && (typeof text === "string" || text === null))
        work.push({ eventId: event.id, questionId, who: `${claimant}:${item.person}`, pool, text });
    }
  }
  if (work.length > MAX_QUESTIONS) return Response.json({ error: "한 번에 너무 많이 알렸어요." }, { status: 400 });

  const taken: Record<string, string[]> = {};
  for (const { eventId, questionId, who, pool, text } of work) {
    if (!(await settle(eventId, questionId, who, pool, text))) (taken[eventId] ??= []).push(questionId);
  }
  return Response.json({ taken }, { headers: { "cache-control": "no-store" } });
}
