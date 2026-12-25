import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/app";

/** 검색·AI 크롤러를 막지 않는다. 관리자와 API만 제외. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
