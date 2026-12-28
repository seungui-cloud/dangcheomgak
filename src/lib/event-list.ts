// 화면에 보내는 이벤트 목록을 가볍게 만든다. 서버에서 부르므로 브라우저 기능을 쓰지 않는다.
import { canBulkWithoutInputs, needsInput } from "./bulk";
import { requiredRunner } from "./runner";
import type { AutoApply, AutoSummary, CatalogEvent, ListEvent } from "./types";

export function summarizeAuto(auto: AutoApply): AutoSummary {
  return {
    runner: requiredRunner(auto),
    fillOnly: auto.recipe.stopBeforeSubmit === true,
    bulkWithoutInputs: canBulkWithoutInputs(auto),
    bulkInputs: auto.questions.some(needsInput),
    ...(auto.recipe.done ? { done: auto.recipe.done } : {}),
  };
}

export function toListEvent({ auto, ...event }: CatalogEvent): ListEvent {
  return auto ? { ...event, auto: summarizeAuto(auto) } : event;
}

/** 마감이 이만큼 지난 이벤트는 응모 기록을 보여 줄 만큼만 보낸다. 서버와 휴대폰의 날짜가 달라도 걸리지 않게 넉넉히 잡는다. */
const ENDED_AFTER_DAYS = 2;

const daysAgo = (date: string, now: Date) => {
  const day = Date.parse(`${date}T00:00:00+09:00`);
  return Number.isNaN(day) ? -Infinity : (now.getTime() - day) / 86_400_000;
};

/**
 * 목록 화면용. 자동 응모 설명서는 요약만 담고(응모할 때 앱이 events.json에서 받는다),
 * 마감이 지난 이벤트는 자동 응모와 정답을 뺀다. 응모 완료 탭에서는 둘 다 쓰지 않는다.
 */
export function toListEvents(catalog: CatalogEvent[], now = new Date()): ListEvent[] {
  return catalog.map((event) => {
    const ended = event.deadline !== "" && daysAgo(event.deadline, now) >= ENDED_AFTER_DAYS + 1;
    if (!ended) return toListEvent(event);
    const slim: ListEvent = { ...event, auto: undefined };
    delete slim.auto;
    delete slim.answers;
    return slim;
  });
}
