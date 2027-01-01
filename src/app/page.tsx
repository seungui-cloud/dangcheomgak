import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { EventBoard } from "@/components/event-board";
import { PublicHome } from "@/components/public-view";
import { FIRST_PAGE, openPage } from "@/lib/event-list";
import { koreanDate } from "@/lib/paging";
import { getCatalog, getOpenCatalog } from "@/server/catalog";

export default function HomePage() {
  return (
    <Suspense fallback={<p className="py-16 text-center text-sub">이벤트를 불러오는 중이에요.</p>}>
      <HomeContent />
    </Suspense>
  );
}

/**
 * 앱 안에서는 응모까지 되는 목록, 앱 밖 브라우저에서는 색인되는 읽기전용 목록을 보여 준다(src/proxy.ts).
 * 마감까지 남은 날 등 시간에 따라 달라지는 화면이라 connection()으로 요청 시점에 그린다(cacheComponents).
 * 앱 목록은 마감이 가까운 이벤트 FIRST_PAGE개만 담아 보내고, 나머지는 화면이 /api/events에서 나눠 받는다.
 */
async function HomeContent() {
  await connection();
  const isApp = ((await headers()).get("user-agent") ?? "").includes("DangcheomgakApp");
  if (!isApp) return <PublicHome catalog={await getCatalog()} />;
  const now = new Date();
  return <EventBoard first={openPage(await getOpenCatalog(koreanDate(now)), null, FIRST_PAGE, now)} />;
}
