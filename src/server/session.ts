import { createHash, randomBytes } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { query } from "./db";

const COOKIE = "dc_session";
const DAYS = 90;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export const isSecure = (request: NextRequest) => request.nextUrl.protocol === "https:";

/** 다른 사이트에서 보낸 변경 요청을 막는다. */
export const isSameOrigin = (request: NextRequest) =>
  request.headers.get("origin") === request.nextUrl.origin;

export async function getUserId(request: NextRequest): Promise<string | null> {
  const token = request.cookies.get(COOKIE)?.value;
  if (!token) return null;
  const [session] = await query<{ user_id: string }>(
    "select user_id from sessions where token_hash = $1 and expires_at > now()",
    [hash(token)],
  );
  return session?.user_id ?? null;
}

export async function startSession(request: NextRequest, response: NextResponse, userId: string) {
  // DB에는 해시만 남겨, 유출돼도 로그인 상태를 훔칠 수 없게 한다.
  const token = randomBytes(32).toString("base64url");
  await query("delete from sessions where user_id = $1 and expires_at <= now()", [userId]);
  await query(
    "insert into sessions (token_hash, user_id, expires_at) values ($1, $2, now() + make_interval(days => $3))",
    [hash(token), userId, DAYS],
  );
  response.cookies.set(COOKIE, token, {
    httpOnly: true,
    secure: isSecure(request),
    sameSite: "lax",
    path: "/",
    maxAge: DAYS * 86_400,
  });
}

export async function endSession(request: NextRequest, response: NextResponse) {
  const token = request.cookies.get(COOKIE)?.value;
  if (token) await query("delete from sessions where token_hash = $1", [hash(token)]);
  response.cookies.delete(COOKIE);
}

/** 카카오 회원번호로 가입하거나 찾아서 로그인시킨다. */
export async function logIn(request: NextRequest, response: NextResponse, kakaoId: string) {
  const [user] = await query<{ id: string }>(
    "insert into users (kakao_id) values ($1) on conflict (kakao_id) do update set kakao_id = excluded.kakao_id returning id",
    [kakaoId],
  );
  await startSession(request, response, user.id);
}
