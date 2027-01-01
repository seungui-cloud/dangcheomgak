// 앱 목록 화면이 이벤트를 나눠 받는다. 처음 쪽은 화면에 담겨 오고, 나머지 쪽과 응모 기록에 있는 지난 이벤트는 /api/events에서 받는다.
import { useEffect, useState } from "react";
import type { EventPage } from "./event-list";
import type { ListEvent } from "./types";

/** ids로 한 번에 묻는 수(/api/events의 MAX_IDS와 같게) */
const IDS_PER_REQUEST = 100;

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url);
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}

type Pages = { first: EventPage; more: ListEvent[]; done: boolean; failed: boolean };
type Extra = { asked: Set<string>; events: ListEvent[]; failed: boolean };

/**
 * 화면에 쓸 이벤트 전부. 나머지 쪽은 뒤에서 차례로 받아 붙이고(openDone), 응모 기록(recordIds)에 있는데
 * 아직 없는 이벤트(마감이 지난 것 등)는 id로 따로 받는다(recordsDone). 화면이 새로 그려져 first가 바뀌면 다시 받는다.
 */
export function useEventPages(first: EventPage, recordIds: string[]) {
  const [pages, setPages] = useState<Pages>({ first, more: [], done: first.next === null, failed: false });
  const [attempt, setAttempt] = useState(0);
  const [extra, setExtra] = useState<Extra>({ asked: new Set(), events: [], failed: false });
  // 화면을 새로 받아 처음 쪽이 바뀌면 이어 받던 것을 버린다.
  if (pages.first !== first) setPages({ first, more: [], done: first.next === null, failed: false });

  useEffect(() => {
    if (first.next === null) return;
    let stopped = false;
    (async () => {
      const more: ListEvent[] = [];
      let after: string | null = first.next;
      while (after && !stopped) {
        const page: EventPage | null = await getJson<EventPage>(`/api/events?after=${encodeURIComponent(after)}`);
        if (stopped) return;
        if (!page) {
          setPages((current) => (current.first === first ? { ...current, done: true, failed: true } : current));
          return;
        }
        more.push(...page.events);
        after = page.next;
        const snapshot = [...more];
        const done = after === null;
        setPages((current) => (current.first === first ? { ...current, more: snapshot, done, failed: false } : current));
      }
    })();
    return () => {
      stopped = true;
    };
  }, [first, attempt]);

  const byId = new Map<string, ListEvent>();
  for (const event of [...extra.events, ...pages.first.events, ...pages.more]) byId.set(event.id, event);

  const missing = recordIds.filter((id) => !byId.has(id) && !extra.asked.has(id));
  // 나머지 쪽을 다 받은 뒤에도 없는 것만 id로 묻는다.
  const wanted = pages.done ? missing.join(",") : "";
  useEffect(() => {
    if (!wanted) return;
    const ids = wanted.split(",");
    let stopped = false;
    (async () => {
      const found: ListEvent[] = [];
      let failed = false;
      for (let start = 0; start < ids.length; start += IDS_PER_REQUEST) {
        const chunk = ids.slice(start, start + IDS_PER_REQUEST);
        const result = await getJson<{ events: ListEvent[] }>(`/api/events?ids=${chunk.map(encodeURIComponent).join(",")}`);
        if (stopped) return;
        if (result) found.push(...result.events);
        else failed = true;
      }
      setExtra((current) => ({
        asked: new Set([...current.asked, ...ids]),
        events: [...current.events, ...found],
        failed: current.failed || failed,
      }));
    })();
    return () => {
      stopped = true;
    };
  }, [wanted]);

  return {
    events: [...byId.values()],
    openDone: pages.done,
    recordsDone: pages.done && missing.length === 0,
    failed: pages.failed || extra.failed,
    retry: () => {
      if (pages.failed) {
        setPages((current) => ({ ...current, done: false, failed: false }));
        setAttempt((count) => count + 1);
      }
      // 못 받은 id를 다시 묻는다(받은 것은 그대로 둔다).
      if (extra.failed) setExtra((current) => ({ ...current, asked: new Set(current.events.map(({ id }) => id)), failed: false }));
    },
  };
}
