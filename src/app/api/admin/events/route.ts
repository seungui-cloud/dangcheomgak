import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { CATALOG } from "@/data/events";
import { canonical, checkCatalog } from "@/lib/event-check";
import type { AdminEventList } from "@/lib/admin-draft";
import type { CatalogEvent } from "@/lib/types";
import { pushNewEvents } from "@/server/push";
import { checkAdmin } from "@/server/admin";
import { EVENTS_TAG, loadCatalog } from "@/server/catalog";
import { hasDatabase, query } from "@/server/db";

const UNAVAILABLE = { error: "이벤트 올리기가 설정되지 않았어요. DB를 확인해 주세요." };
const DENIED = { error: "관리자만 쓸 수 있어요." };

/** 관리 화면이 고칠 이벤트 목록. events.ts와 DB를 합친 것과, 각 이벤트가 어디서 왔는지 */
export async function GET(request: NextRequest) {
  if (!hasDatabase()) return Response.json(UNAVAILABLE, { status: 503 });
  if (!(await checkAdmin(request))) return Response.json(DENIED, { status: 401 });
  const rows = await query<{ id: string; edited_in_admin: boolean; updated_at: Date }>(
    "select id, edited_in_admin, updated_at from events",
  );
  const meta: AdminEventList["meta"] = Object.fromEntries(CATALOG.map(({ id }) => [id, { source: "code" as const }]));
  for (const row of rows)
    meta[row.id] = { source: row.edited_in_admin ? "admin" : "db", updatedAt: new Date(row.updated_at).toISOString() };
  const body: AdminEventList = { events: await loadCatalog(), meta };
  return Response.json(body, { headers: { "cache-control": "no-store" } });
}

/**
 * 이벤트를 배포 없이 올린다. 업로드 스크립트(관리자 토큰)와 관리 화면(관리자 카카오 계정)이 쓴다.
 * dryRun이면 바뀔 내용만 알려 준다. 이벤트를 지우는 건 아래 DELETE(같은 이벤트를 합칠 때만)로 한다.
 * 관리 화면에서 고친 이벤트는 스크립트가 덮어쓰지 않고 skipped로 알려 준다. overwriteAdmin이면 덮어쓴다.
 */
export async function POST(request: NextRequest) {
  if (!hasDatabase()) return Response.json(UNAVAILABLE, { status: 503 });
  const who = await checkAdmin(request);
  if (!who) return Response.json(DENIED, { status: 401 });

  const body = (await request.json().catch(() => null)) as
    | { events?: unknown; dryRun?: unknown; overwriteAdmin?: unknown }
    | null;
  const events = body?.events;
  if (!Array.isArray(events) || events.length === 0 || events.length > 2000)
    return Response.json({ error: "events 목록이 없어요." }, { status: 400 });
  const problems = checkCatalog(events);
  if (problems.length > 0) return Response.json({ error: "형식이 맞지 않는 이벤트가 있어요.", problems }, { status: 400 });

  const current = new Map((await loadCatalog()).map((event) => [event.id, event]));
  const protectedIds =
    who === "token" && body?.overwriteAdmin !== true
      ? new Set((await query<{ id: string }>("select id from events where edited_in_admin")).map(({ id }) => id))
      : new Set<string>();
  const added: { id: string; title: string }[] = [];
  const updated: { id: string; title: string; keys: string[] }[] = [];
  const skipped: { id: string; title: string }[] = [];
  const changed: CatalogEvent[] = [];
  for (const event of events as CatalogEvent[]) {
    const before = current.get(event.id);
    if (!before) added.push({ id: event.id, title: event.title });
    else if (canonical(before) === canonical(event)) continue;
    else if (protectedIds.has(event.id)) {
      skipped.push({ id: event.id, title: event.title });
      continue;
    } else {
      const keys = [...new Set([...Object.keys(before), ...Object.keys(event)])].filter(
        (key) => canonical(before[key as keyof CatalogEvent]) !== canonical(event[key as keyof CatalogEvent]),
      );
      updated.push({ id: event.id, title: event.title, keys });
    }
    changed.push(event);
  }

  const apply = body?.dryRun !== true && changed.length > 0;
  if (apply) {
    await query(
      `insert into events (id, data, edited_in_admin)
       select item->>'id', item, $2 from jsonb_array_elements($1::jsonb) as item
       on conflict (id) do update set data = excluded.data, edited_in_admin = excluded.edited_in_admin, updated_at = now()`,
      [JSON.stringify(changed), who === "user"],
    );
    revalidateTag(EVENTS_TAG, { expire: 0 });
  }
  // 새로 올린 이벤트 중 아직 마감 전인 것만 앱에 푸시로 알린다.
  const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
  const open = added.filter(({ id }) => {
    const deadline = (events as CatalogEvent[]).find((event) => event.id === id)?.deadline ?? "";
    return deadline === "" || deadline >= today;
  });
  // 밤(한국 시각 21시~8시)에는 푸시를 보내지 않는다. 앱이 아침 첫 확인 때 밤사이 올라온 이벤트를 알린다.
  const hour = new Date(Date.now() + 9 * 3600_000).getUTCHours();
  const night = hour >= 21 || hour < 8;
  const push = !apply ? "skipped" : night ? "night" : await pushNewEvents(open);
  if (push !== "sent" && push !== "skipped" && push !== "night") console.warn(`새 이벤트 푸시 실패: ${push}`);
  return Response.json({
    applied: apply,
    added,
    updated,
    skipped,
    unchanged: events.length - changed.length - skipped.length,
    push,
  });
}

/**
 * 같은 이벤트가 두 번 올라갔을 때 DB에만 있는 쪽(from)을 지우고 남길 쪽(to)으로 합친다. 업로드 스크립트(관리자 토큰)만 쓴다.
 * 응모 기록이 이벤트 id를 가리키므로, from의 기록('from'과 'from:사람 id')은 to로 옮긴다. 같은 사람이 둘 다 기록했으면 나중에 바꾼 쪽을 남긴다.
 * events.ts에 있는 이벤트는 지우지 않는다(다음 배포 때 되살아난다). dryRun이면 기록 수만 알려 준다.
 */
export async function DELETE(request: NextRequest) {
  if (!hasDatabase()) return Response.json(UNAVAILABLE, { status: 503 });
  if ((await checkAdmin(request)) !== "token") return Response.json(DENIED, { status: 401 });

  const body = (await request.json().catch(() => null)) as { merge?: unknown; dryRun?: unknown } | null;
  const pairs = Array.isArray(body?.merge) ? (body.merge as { from?: unknown; to?: unknown }[]) : [];
  if (pairs.length === 0 || pairs.length > 20) return Response.json({ error: "merge 목록이 없어요." }, { status: 400 });

  const catalog = new Set((await loadCatalog()).map(({ id }) => id));
  const code = new Set(CATALOG.map(({ id }) => id));
  const inDb = new Set((await query<{ id: string }>("select id from events")).map(({ id }) => id));
  const problems = pairs.flatMap(({ from, to }) => {
    if (typeof from !== "string" || typeof to !== "string" || from === to) return [`from·to가 맞지 않아요: ${from} → ${to}`];
    if (code.has(from)) return [`${from}: events.ts에 있는 이벤트는 지울 수 없어요.`];
    if (!inDb.has(from)) return [`${from}: DB에 없는 이벤트예요.`];
    if (!catalog.has(to)) return [`${to}: 남길 이벤트가 목록에 없어요.`];
    return [];
  });
  if (problems.length > 0) return Response.json({ error: "합칠 수 없는 이벤트가 있어요.", problems }, { status: 400 });

  /** 이벤트 하나의 응모 기록 수(나 + 함께 응모할 사람)와 기록한 계정 수, 상태별 수 */
  const count = async (id: string) => {
    const rows = await query<{ status: string; records: string; users: string }>(
      `select status, count(*) as records, count(distinct user_id) as users from records
       where event_id = $1 or left(event_id, length($1) + 1) = $1 || ':' group by status`,
      [id],
    );
    return Object.fromEntries(rows.map((row) => [row.status, { records: Number(row.records), users: Number(row.users) }]));
  };

  const dryRun = body?.dryRun !== false;
  const results = [];
  for (const { from, to } of pairs as { from: string; to: string }[]) {
    const before = { from: await count(from), to: await count(to) };
    if (!dryRun) {
      // 기록 옮기기와 이벤트 지우기를 한 문장으로 해서 중간에 끊기지 않게 한다.
      await query(
        `with moved as (
           delete from records where event_id = $1 or left(event_id, length($1) + 1) = $1 || ':'
           returning user_id, event_id, status, changed_at
         ), merged as (
           insert into records (user_id, event_id, status, changed_at)
           select user_id, $2 || substr(event_id, length($1) + 1), status, changed_at from moved
           on conflict (user_id, event_id) do update
           set status = excluded.status, changed_at = excluded.changed_at
           where excluded.changed_at > records.changed_at
           returning 1
         )
         delete from events where id = $1`,
        [from, to],
      );
    }
    results.push({ from, to, before, after: dryRun ? null : { to: await count(to) } });
  }
  if (!dryRun) revalidateTag(EVENTS_TAG, { expire: 0 });
  return Response.json({ applied: !dryRun, results });
}
