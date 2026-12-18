import { NextResponse, type NextRequest } from "next/server";
import { STATUSES, type Records, type Status } from "@/lib/types";
import { missingSettings, query } from "@/server/db";
import { getCatalog } from "@/server/catalog";
import { getUserId, isSameOrigin } from "@/server/session";

/** 함께 응모할 사람은 기기에서 만든 무작위 id로만 구분한다. 이름이나 관계는 서버로 오지 않는다. */
const PERSON_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** '이벤트 id'(나) 또는 '이벤트 id:사람 id'(함께 응모할 사람) */
function isRecordKey(key: string, eventIds: Set<string>) {
  const [eventId, personId, ...rest] = key.split(":");
  return rest.length === 0 && eventIds.has(eventId) && (personId === undefined || PERSON_ID.test(personId));
}

/** 이벤트 목록에 있는 id와 정해진 상태만 받는다. 그 밖의 값은 버린다. */
function sanitize(value: unknown, eventIds: Set<string>): [string, Status, number][] {
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([id, record]): [string, Status, number][] => {
    const { status, at } = (record ?? {}) as { status?: unknown; at?: unknown };
    const valid = isRecordKey(id, eventIds) && typeof status === "string" && Object.hasOwn(STATUSES, status);
    if (!valid || typeof at !== "number" || !Number.isFinite(at)) return [];
    return [[id, status as Status, Math.min(Math.max(0, Math.trunc(at)), Date.now())]];
  });
}

/** 기기의 기록을 합치고(나중에 바꾼 쪽이 우선), 합친 결과를 돌려준다. */
export async function PUT(request: NextRequest) {
  if (!isSameOrigin(request)) return new NextResponse(null, { status: 403 });
  const missing = missingSettings();
  if (missing.length > 0) return Response.json({ available: false, missing, accountId: null });

  const accountId = await getUserId(request);
  if (!accountId) return Response.json({ available: true, accountId: null });

  const body = (await request.json().catch(() => null)) as { owner?: unknown; records?: unknown } | null;
  // 같은 브라우저를 쓰던 다른 사람의 기록이 섞이지 않게 한다.
  const incoming = !body?.owner || body.owner === accountId ? sanitize(body?.records, new Set((await getCatalog()).map((event) => event.id))) : [];
  if (incoming.length > 0) {
    await query(
      `insert into records (user_id, event_id, status, changed_at)
       select $1, * from unnest($2::text[], $3::text[], $4::bigint[])
       on conflict (user_id, event_id) do update
       set status = excluded.status, changed_at = excluded.changed_at
       where excluded.changed_at > records.changed_at`,
      [accountId, incoming.map(([id]) => id), incoming.map(([, status]) => status), incoming.map(([, , at]) => at)],
    );
  }

  const rows = await query<{ event_id: string; status: Status; changed_at: string }>(
    "select event_id, status, changed_at from records where user_id = $1",
    [accountId],
  );
  const records: Records = Object.fromEntries(
    rows.map((row) => [row.event_id, { status: row.status, at: Number(row.changed_at) }]),
  );
  return Response.json({ available: true, accountId, records });
}
