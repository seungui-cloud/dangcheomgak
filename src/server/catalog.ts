import { cacheLife, cacheTag } from "next/cache";
import { CATALOG } from "@/data/events";
import { isOpenOn } from "@/lib/paging";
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

/** DB를 읽지 못하면 기본 목록을 쓰고 금방 다시 시도한다. */
async function loadOrDefault(): Promise<CatalogEvent[]> {
  try {
    const catalog = await loadCatalog();
    cacheLife("hours");
    return catalog;
  } catch (error) {
    console.error("DB의 이벤트를 읽지 못해 기본 목록을 씁니다.", error);
    cacheLife("minutes");
    return CATALOG;
  }
}

/*
 * 아래 둘은 요청마다 부르는 화면(목록 첫 화면, 상세, /api/events)이 쓴다. 'use cache'는 서버리스에서 인스턴스 메모리에만
 * 남아 요청마다 DB를 다시 읽기 쉬워서, 작은 결과만 Vercel 공용 캐시(use cache: remote)에 담는다.
 * 전체 목록은 커서(항목 하나 2MB 제한) 담지 않는다. 새로 올리면 EVENTS_TAG로 함께 지운다.
 */

/** 그 날(한국 날짜) 아직 응모할 수 있는 이벤트. 날마다 새 항목이 된다. */
export async function getOpenCatalog(today: string): Promise<CatalogEvent[]> {
  "use cache: remote";
  cacheTag(EVENTS_TAG);
  return (await loadOrDefault()).filter((event) => isOpenOn(event, today));
}

/** 이벤트 하나(마감이 지난 것 포함). 없으면 null */
export async function getEvent(id: string): Promise<CatalogEvent | null> {
  "use cache: remote";
  cacheTag(EVENTS_TAG);
  return (await loadOrDefault()).find((event) => event.id === id) ?? null;
}
