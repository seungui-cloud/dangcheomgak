import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { isSecure } from "./session";

// 테스트에서만 가짜 서버 주소로 바꾼다.
const AUTH = process.env.KAKAO_AUTH_ORIGIN ?? "https://kauth.kakao.com";
const API = process.env.KAKAO_API_ORIGIN ?? "https://kapi.kakao.com";

const COOKIE = "dc_oauth";
const COOKIE_PATH = "/api/auth/callback/kakao";

/** admin은 로그인과 같고, 끝나면 관리 화면(/admin)으로 돌아간다. */
export type Purpose = "login" | "delete" | "admin";

const redirectUri = (request: NextRequest) => `${request.nextUrl.origin}${COOKIE_PATH}`;

/** 카카오 인증 화면으로 보낸다. 닉네임 같은 동의항목은 요청하지 않는다. */
export function redirectToKakao(request: NextRequest, purpose: Purpose) {
  const state = randomBytes(24).toString("base64url");
  const url = new URL("/oauth/authorize", AUTH);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: process.env.KAKAO_CLIENT_ID!,
    redirect_uri: redirectUri(request),
    state,
  }).toString();

  const response = NextResponse.redirect(url, 303);
  response.cookies.set(COOKIE, `${purpose}.${state}`, {
    httpOnly: true,
    secure: isSecure(request),
    sameSite: "lax",
    path: COOKIE_PATH,
    maxAge: 600,
  });
  return response;
}

/** 우리가 시작한 요청이 맞으면 목적을, 아니면 null을 돌려준다. */
export function readPurpose(request: NextRequest): Purpose | null {
  const [purpose, state] = request.cookies.get(COOKIE)?.value.split(".") ?? [];
  if (!state || state !== request.nextUrl.searchParams.get("state")) return null;
  return purpose === "login" || purpose === "delete" || purpose === "admin" ? purpose : null;
}

export function clearPurpose(response: NextResponse) {
  response.cookies.set(COOKIE, "", { path: COOKIE_PATH, maxAge: 0 });
}

async function kakaoFetch<T>(url: string, init: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    const { error_code: code } = (await response.json().catch(() => ({}))) as { error_code?: string };
    throw new Error(`카카오 응답 ${response.status} ${code ?? ""}`);
  }
  return response.json() as Promise<T>;
}

/** 인가 코드를 회원번호로 바꾼다. 토큰은 저장하지 않는다. */
export async function identify(request: NextRequest, code: string) {
  const { access_token: accessToken } = await kakaoFetch<{ access_token: string }>(`${AUTH}/oauth/token`, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: process.env.KAKAO_CLIENT_ID!,
      client_secret: process.env.KAKAO_CLIENT_SECRET!,
      redirect_uri: redirectUri(request),
      code,
    }),
  });
  const { id } = await tokenInfo(accessToken);
  return { kakaoId: String(id), accessToken };
}

const tokenInfo = (accessToken: string) =>
  kakaoFetch<{ id: number; app_id: number }>(`${API}/v1/user/access_token_info`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

/**
 * 당첨각 앱이 카카오톡으로 받은 토큰을 회원번호로 바꾼다.
 * 다른 카카오 앱에서 받은 토큰으로 로그인하지 못하게, 우리 앱에서 발급된 토큰인지 확인한다.
 */
export async function identifyAppToken(accessToken: string) {
  const { id, app_id: appId } = await tokenInfo(accessToken);
  if (String(appId) !== process.env.KAKAO_APP_ID) throw new Error("다른 카카오 앱의 토큰");
  return String(id);
}

export const unlink = (accessToken: string) =>
  kakaoFetch(`${API}/v1/user/unlink`, { method: "POST", headers: { Authorization: `Bearer ${accessToken}` } });
