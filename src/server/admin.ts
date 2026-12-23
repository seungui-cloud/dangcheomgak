import { createHash, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { query } from "./db";
import { getUserId, isSameOrigin } from "./session";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** 관리자 카카오 회원번호. Vercel 환경 변수 ADMIN_KAKAO_IDS에 쉼표로 적는다. */
export const adminKakaoIds = () =>
  (process.env.ADMIN_KAKAO_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

/** 로그인한 사람의 카카오 회원번호. 로그인하지 않았으면 null */
export async function getKakaoId(request: NextRequest): Promise<string | null> {
  const userId = await getUserId(request);
  if (!userId) return null;
  const [user] = await query<{ kakao_id: string }>("select kakao_id from users where id = $1", [userId]);
  return user?.kakao_id ?? null;
}

/**
 * 관리자인지 본다.
 * - token: 업로드 스크립트(scripts/publish-events.mjs)가 보낸 ADMIN_TOKEN
 * - user: 관리 화면에서 ADMIN_KAKAO_IDS의 카카오 계정으로 로그인한 사람. 바꾸는 요청은 같은 사이트에서 온 것만 받는다.
 */
export async function checkAdmin(request: NextRequest): Promise<"token" | "user" | null> {
  const header = request.headers.get("authorization");
  if (header) {
    const token = process.env.ADMIN_TOKEN;
    if (!token || token.length < 32) return null;
    return timingSafeEqual(digest(header), digest(`Bearer ${token}`)) ? "token" : null;
  }
  if (request.method !== "GET" && !isSameOrigin(request)) return null;
  const kakaoId = await getKakaoId(request);
  return kakaoId !== null && adminKakaoIds().includes(kakaoId) ? "user" : null;
}
