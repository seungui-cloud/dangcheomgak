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
 * dryRun이면 바뀔 내용만 알려 준다. 이벤트를 지우는 기능은 없다.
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
