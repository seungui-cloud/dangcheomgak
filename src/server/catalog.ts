import { cacheLife, cacheTag } from "next/cache";
import { CATALOG } from "@/data/events";
import type { CatalogEvent } from "@/lib/types";
import { hasDatabase, query } from "./db";

export const EVENTS_TAG = "events";

/** events.ts의 목록에 DB에 올린 이벤트를 덮어쓴다. 같은 id면 DB 쪽, 새 id는 뒤에 붙인다. 캐시하지 않는다. */
export async function loadCatalog(): Promise<CatalogEvent[]> {
  if (!hasDatabase()) return CATALOG;
  const rows = await query<{ data: CatalogEvent }>("select data from events order by updated_at, id");
  const merged = new Map(CATALOG.map((event) => [event.id, event]));
  for (const { data } of rows) merged.set(data.id, data);
  return [...merged.values()];
}

/** 화면과 events.json이 쓰는 이벤트 목록. 새로 올리면 EVENTS_TAG로 바로 갱신한다. */
export async function getCatalog(): Promise<CatalogEvent[]> {
  "use cache";
  cacheTag(EVENTS_TAG);
  try {
    const catalog = await loadCatalog();
    cacheLife("hours");
    return catalog;
  } catch (error) {
    // DB가 잠깐 안 될 때도 목록은 보여 준다. 금방 다시 시도한다.
    console.error("DB의 이벤트를 읽지 못해 기본 목록을 씁니다.", error);
    cacheLife("minutes");
    return CATALOG;
  }
}
