import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { EventBoard } from "@/components/event-board";
import { PublicHome } from "@/components/public-view";
import { toListEvents } from "@/lib/event-list";
import { getCatalog } from "@/server/catalog";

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
 */
async function HomeContent() {
  await connection();
  const catalog = await getCatalog();
  const isApp = ((await headers()).get("user-agent") ?? "").includes("DangcheomgakApp");
  return isApp ? <EventBoard catalog={toListEvents(catalog)} /> : <PublicHome catalog={catalog} />;
}
