import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { canonical, checkCatalog } from "@/lib/event-check";
import type { CatalogEvent } from "@/lib/types";
import { EVENTS_TAG, loadCatalog } from "@/server/catalog";
import { hasDatabase, query } from "@/server/db";

const digest = (value: string) => createHash("sha256").update(value).digest();

function isAdmin(request: NextRequest, token: string) {
  return timingSafeEqual(digest(request.headers.get("authorization") ?? ""), digest(`Bearer ${token}`));
}

/**
 * 운영자가 이벤트를 배포 없이 올린다(scripts/publish-events.mjs).
 * dryRun이면 바뀔 내용만 알려 준다. 이벤트를 지우는 기능은 없다.
 */
export async function POST(request: NextRequest) {
  const token = process.env.ADMIN_TOKEN;
  if (!token || token.length < 32 || !hasDatabase())
    return Response.json({ error: "이벤트 올리기가 설정되지 않았어요. ADMIN_TOKEN과 DB를 확인해 주세요." }, { status: 503 });
  if (!isAdmin(request, token)) return Response.json({ error: "관리자 토큰이 맞지 않아요." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { events?: unknown; dryRun?: unknown } | null;
  const events = body?.events;
  if (!Array.isArray(events) || events.length === 0 || events.length > 2000)
    return Response.json({ error: "events 목록이 없어요." }, { status: 400 });
  const problems = checkCatalog(events);
  if (problems.length > 0) return Response.json({ error: "형식이 맞지 않는 이벤트가 있어요.", problems }, { status: 400 });

  const current = new Map((await loadCatalog()).map((event) => [event.id, event]));
  const added: { id: string; title: string }[] = [];
  const updated: { id: string; title: string; keys: string[] }[] = [];
  const changed: CatalogEvent[] = [];
  for (const event of events as CatalogEvent[]) {
    const before = current.get(event.id);
    if (!before) added.push({ id: event.id, title: event.title });
    else if (canonical(before) !== canonical(event)) {
      const keys = [...new Set([...Object.keys(before), ...Object.keys(event)])].filter(
        (key) => canonical(before[key as keyof CatalogEvent]) !== canonical(event[key as keyof CatalogEvent]),
      );
      updated.push({ id: event.id, title: event.title, keys });
    } else continue;
    changed.push(event);
  }

  const apply = body?.dryRun !== true && changed.length > 0;
  if (apply) {
    await query(
      `insert into events (id, data)
       select item->>'id', item from jsonb_array_elements($1::jsonb) as item
       on conflict (id) do update set data = excluded.data, updated_at = now()`,
      [JSON.stringify(changed)],
    );
    revalidateTag(EVENTS_TAG, { expire: 0 });
  }
  return Response.json({ applied: apply, added, updated, unchanged: events.length - changed.length });
}
