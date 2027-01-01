// 앱 목록을 마감이 가까운 순서로 나눠 보낸다. 다른 파일을 부르지 않아 테스트에서 바로 읽는다.

type Dated = { id: string; deadline: string; deadlineTime?: string };

/** 한국 날짜(YYYY-MM-DD). 서버는 UTC로 돌아서 날짜를 따로 맞춘다. */
export const koreanDate = (now: Date) => new Date(now.getTime() + 9 * 3_600_000).toISOString().slice(0, 10);

/** 그 날(한국 날짜) 아직 응모할 수 있는지: 마감일이 그날 이후이거나 없다. */
export const isOpenOn = (event: Dated, today: string) => event.deadline === "" || event.deadline >= today;

/** 마감이 가까운 순서로 줄 세우는 열쇠. 마감일이 없는 이벤트는 맨 뒤, 같으면 id 순. 다음 쪽 위치(after)로도 쓴다. */
export const pageKey = (event: Dated) => `${event.deadline || "9999-12-31"}T${event.deadlineTime || "24:00"}|${event.id}`;

/**
 * 아직 응모할 수 있는 이벤트(마감일이 오늘 이후이거나 없는 것)를 마감이 가까운 순서로 한 쪽 자른다.
 * after는 앞 쪽 마지막 이벤트의 pageKey다. 순서로 자르므로 그사이 이벤트가 올라오거나 빠져도 받은 것이 겹치지 않는다.
 * (이미 지나온 자리에 새로 올라온 이벤트는 화면을 새로 받을 때 보인다.)
 */
export function pageOf<T extends Dated>(events: T[], after: string | null, limit: number, now = new Date()) {
  const today = koreanDate(now);
  const open = events
    .filter((event) => isOpenOn(event, today))
    .map((event) => ({ key: pageKey(event), event }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  const rest = after ? open.filter(({ key }) => key > after) : open;
  const page = rest.slice(0, limit);
  return {
    items: page.map(({ event }) => event),
    next: rest.length > limit ? page[page.length - 1].key : null,
    total: open.length,
  };
}
