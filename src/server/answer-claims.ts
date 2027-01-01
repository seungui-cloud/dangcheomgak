import { query } from "./db";

/**
 * 답변 모음 자리(answer_claims). 칸마다 번호(slot) 하나를 한 사람만 가진다(unique). 같은 사람(claimant)은 늘 같은 번호를 받는다.
 * - 잡아 두기(hold): 1.1.0부터의 앱은 응모 화면을 열 때 HOLD_MINUTES 동안만 잡아 둔다(hold_until).
 *   제출하면 확정(hold_until = null)하고, 고쳐 쓰거나 끄면 돌려준다. 그 안에 내지 않으면 다음 사람이 그 번호를 받는다.
 * - 예전 앱(1.0.2)은 제출을 알려 주지 않으므로 받는 즉시 확정한다(hold_until = null).
 * 살아 있는 자리: hold_until이 없거나 아직 지나지 않은 것.
 */
export const HOLD_MINUTES = 60;
const ALIVE = "(hold_until is null or hold_until > now())";

type Row = { slot: number; hold_until: Date | null };

async function mine(eventId: string, questionId: string, claimant: string): Promise<Row | undefined> {
  return (
    await query<Row>("select slot, hold_until from answer_claims where event_id = $1 and question_id = $2 and claimant = $3", [
      eventId,
      questionId,
      claimant,
    ])
  )[0];
}

/** 이 사람의 번호. 없으면 비어 있는 가장 앞 번호를 잡는다. 다 찼으면 null. hold면 잡아 두기(다시 열면 1시간 늘림) */
export async function claim(eventId: string, questionId: string, claimant: string, size: number, hold: boolean): Promise<number | null> {
  const before = await mine(eventId, questionId, claimant);
  if (before && (before.hold_until === null || before.hold_until.getTime() > Date.now())) {
    if (before.hold_until !== null)
      await query(
        `update answer_claims set hold_until = now() + make_interval(mins => $4) where event_id = $1 and question_id = $2 and claimant = $3`,
        [eventId, questionId, claimant, HOLD_MINUTES],
      );
    return before.slot < size ? before.slot : null;
  }
  // 시간이 지난 잡아 두기는 지우고 다시 나눈다.
  await query(`delete from answer_claims where event_id = $1 and question_id = $2 and hold_until <= now()`, [eventId, questionId]);
  // 동시에 같은 번호를 잡으면 unique(slot)에 걸린다. 그때는 다시 고른다.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const [row] = await query<{ slot: number }>(
        `insert into answer_claims (event_id, question_id, claimant, slot, hold_until)
         select $1, $2, $3, s, case when $5 then now() + make_interval(mins => $6) end
         from generate_series(0, $4 - 1) s
         where not exists (select 1 from answer_claims c where c.event_id = $1 and c.question_id = $2 and c.slot = s)
         order by s limit 1
         on conflict (event_id, question_id, claimant) do update set slot = answer_claims.slot
         returning slot`,
        [eventId, questionId, claimant, size, hold, HOLD_MINUTES],
      );
      return row ? row.slot : null;
    } catch (error) {
      if ((error as { code?: string }).code !== "23505") throw error;
    }
  }
  return null;
}

const same = (text: string, pooled: string) => text.trim() !== "" && (text.trim() === pooled.trim() || pooled.startsWith(text.trim()));

/**
 * 제출 직전에 부른다. text가 받은 글 그대로면 확정하고 true. 고쳐 썼거나 비웠으면(null 포함) 자리를 돌려주고 true.
 * 잡아 둔 시간이 지나 그 글이 다른 사람에게 갔으면 false(앱이 직접 적게 한다). 아직 아무도 안 가져갔으면 다시 잡아 확정한다.
 */
export async function settle(eventId: string, questionId: string, claimant: string, pool: string[], text: string | null): Promise<boolean> {
  const row = await mine(eventId, questionId, claimant);
  const alive = row && (row.hold_until === null || row.hold_until.getTime() > Date.now());
  if (row && alive && text !== null && same(text, pool[row.slot] ?? "")) {
    await query(`update answer_claims set hold_until = null where event_id = $1 and question_id = $2 and claimant = $3`, [
      eventId,
      questionId,
      claimant,
    ]);
    return true;
  }
  const slot = text === null ? -1 : pool.findIndex((pooled) => same(text, pooled));
  if (slot < 0) {
    // 직접 쓴 글: 자리를 돌려준다. 이미 확정한 자리(다른 이벤트처럼 제출한 것)는 두지 않는다 — 같은 칸을 다시 고쳐 낸 경우라 돌려준다.
    if (row) await query(`delete from answer_claims where event_id = $1 and question_id = $2 and claimant = $3`, [eventId, questionId, claimant]);
    return true;
  }
  // 받은 글로 내려는데 자리가 없어졌다(시간이 지남): 그 번호가 비어 있으면 다시 확정하고, 다른 사람이 가졌으면 막는다.
  if (row) await query(`delete from answer_claims where event_id = $1 and question_id = $2 and claimant = $3`, [eventId, questionId, claimant]);
  await query(`delete from answer_claims where event_id = $1 and question_id = $2 and hold_until <= now()`, [eventId, questionId]);
  try {
    const [taken] = await query<{ slot: number }>(
      `insert into answer_claims (event_id, question_id, claimant, slot, hold_until) values ($1, $2, $3, $4, null)
       on conflict do nothing returning slot`,
      [eventId, questionId, claimant, slot],
    );
    return taken !== undefined;
  } catch (error) {
    if ((error as { code?: string }).code !== "23505") throw error;
    return false;
  }
}

/** 칸마다 살아 있는 자리 수. 남은 자리 = 모음 크기 - 이 수 */
export async function usedCounts(eventIds: string[]): Promise<Map<string, number>> {
  const rows = await query<{ event_id: string; question_id: string; used: number }>(
    `select event_id, question_id, count(*)::int as used from answer_claims where event_id = any($1) and ${ALIVE} group by event_id, question_id`,
    [eventIds],
  );
  return new Map(rows.map((row) => [`${row.event_id}\n${row.question_id}`, row.used]));
}
