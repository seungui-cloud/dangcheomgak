import { NextResponse, type NextRequest } from "next/server";
import { query } from "@/server/db";
import { clearPurpose, identify, readPurpose, unlink } from "@/server/kakao";
import { endSession, getUserId, logIn } from "@/server/session";

async function login(request: NextRequest, kakaoId: string, back = "/account#login") {
  const response = NextResponse.redirect(new URL(back, request.nextUrl));
  await logIn(request, response, kakaoId);
  return response;
}

async function deleteAccount(request: NextRequest, kakaoId: string, accessToken: string) {
  const userId = await getUserId(request);
  const deleted = await query("delete from users where id = $1 and kakao_id = $2 returning id", [userId, kakaoId]);
  if (deleted.length === 0) return NextResponse.redirect(new URL("/account#mismatch", request.nextUrl));

  // 기록은 이미 지웠으므로, 카카오 연결 해제가 실패해도 탈퇴는 끝난 것으로 본다.
  await unlink(accessToken).catch((error) => console.error("카카오 연결 해제 실패", error));
  const response = NextResponse.redirect(new URL("/account#deleted", request.nextUrl));
  await endSession(request, response);
  return response;
}

export async function GET(request: NextRequest) {
  const purpose = readPurpose(request);
  const code = request.nextUrl.searchParams.get("code");
  let response: NextResponse;

  if (!purpose || !code) {
    const cancelled = request.nextUrl.searchParams.get("error") === "access_denied";
    response = NextResponse.redirect(new URL(`/account#${cancelled ? "cancelled" : "failed"}`, request.nextUrl));
  } else {
    try {
      const { kakaoId, accessToken } = await identify(request, code);
      if (purpose === "login") response = await login(request, kakaoId);
      else if (purpose === "admin") response = await login(request, kakaoId, "/admin");
      else response = await deleteAccount(request, kakaoId, accessToken);
    } catch (error) {
      console.error("카카오 로그인 처리 실패", error);
      response = NextResponse.redirect(new URL("/account#failed", request.nextUrl));
    }
  }
  clearPurpose(response);
  return response;
}
