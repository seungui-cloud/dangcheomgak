import type { NextRequest } from "next/server";
import { getCatalog } from "@/server/catalog";
import { hasDatabase, query } from "@/server/db";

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
 * 받는 것: { claimant, requests: [{ eventId, questionIds, person }] }. 돌려주는 것: { answers: { 이벤트 id: { 칸 id: 글 } } }
 * 이름·연락처는 받지 않는다. 같은 휴대폰에서 같은 사람으로 다시 열면 같은 글이 온다.
 */
export async function POST(request: NextRequest) {
  if (!hasDatabase()) return Response.json({ answers: {} });
  const body = (await request.json().catch(() => null)) as { claimant?: unknown; requests?: unknown } | null;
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
    const slot = await claim(eventId, questionId, who, pool.length);
    if (slot === null) continue;
    (answers[eventId] ??= {})[questionId] = pool[slot];
  }
  return Response.json({ answers }, { headers: { "cache-control": "no-store" } });
}

/** 이 사람이 받은 번호. 없으면 다음 번호를 잡는다. 모음을 다 썼으면 null */
async function claim(eventId: string, questionId: string, claimant: string, size: number): Promise<number | null> {
  const mine = async () =>
    (
      await query<{ slot: number }>(
        "select slot from answer_claims where event_id = $1 and question_id = $2 and claimant = $3",
        [eventId, questionId, claimant],
      )
    )[0]?.slot;
  const before = await mine();
  if (before !== undefined) return before < size ? before : null;
  // 동시에 같은 번호를 잡으면 unique(slot)에 걸린다. 그때는 다시 센다.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const [row] = await query<{ slot: number }>(
        `insert into answer_claims (event_id, question_id, claimant, slot)
         select $1, $2, $3, coalesce(max(slot) + 1, 0) from answer_claims where event_id = $1 and question_id = $2
         having coalesce(max(slot) + 1, 0) < $4
         on conflict (event_id, question_id, claimant) do nothing
         returning slot`,
        [eventId, questionId, claimant, size],
      );
      if (row) return row.slot;
      const now = await mine();
      return now !== undefined && now < size ? now : null;
    } catch (error) {
      if ((error as { code?: string }).code !== "23505") throw error;
    }
  }
  return null;
}
