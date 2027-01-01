import type { NextRequest } from "next/server";
import { NEXT_PAGE, openPage, pickEvents } from "@/lib/event-list";
import { koreanDate } from "@/lib/paging";
import { getEvent, getOpenCatalog } from "@/server/catalog";

/** 한 번에 물을 수 있는 id 수 */
const MAX_IDS = 100;

/**
 * 앱 목록 화면이 이벤트를 나눠 받는 곳. 처음 쪽은 화면에 담겨 오고, 나머지는 여기서 받는다.
 * - ?after=<pageKey>: 아직 응모할 수 있는 이벤트의 다음 쪽({ events, next, total })
 * - ?ids=a,b,c: 응모 기록에 있는 이벤트(마감이 지난 것 포함, { events })
 * 자동 응모 설명서는 요약만 담는다(응모할 때 앱이 events.json에서 받는다).
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const ids = params.get("ids");
  if (ids !== null) {
    const wanted = [...new Set(ids.split(",").filter(Boolean))].slice(0, MAX_IDS);
    const found = (await Promise.all(wanted.map(getEvent))).filter((event) => event !== null);
    return Response.json({ events: pickEvents(found, wanted) });
  }
  const now = new Date();
  const limit = Math.min(Math.max(Number(params.get("limit")) || NEXT_PAGE, 1), 100);
  return Response.json(openPage(await getOpenCatalog(koreanDate(now)), params.get("after") || null, limit, now));
}
