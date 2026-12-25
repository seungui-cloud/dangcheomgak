import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { openEvents } from "@/components/public-view";
import { SITE_URL } from "@/lib/app";
import { getCatalog } from "@/server/catalog";

/** 공개 페이지 + 앱 밖에서 열리는 읽기전용 이벤트 상세. 열린 이벤트는 시간에 따라 바뀌어 요청 시점에 만든다. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const pages = ["/", "/guide", "/privacy", "/account/delete"].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly" as const,
  }));
  const events = openEvents(await getCatalog()).map((event) => ({
    url: `${SITE_URL}/events/${event.id}`,
    changeFrequency: "daily" as const,
  }));
  return [...pages, ...events];
}
