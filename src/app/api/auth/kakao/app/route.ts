import { NextResponse, type NextRequest } from "next/server";
import { missingSettings } from "@/server/db";
import { identifyAppToken } from "@/server/kakao";
import { isSameOrigin, logIn } from "@/server/session";

/**
 * 당첨각 안드로이드 앱의 카카오톡 로그인.
 * 앱 화면 안의 웹페이지에서는 카카오톡 로그인을 쓸 수 없어서, 앱이 카카오톡으로 받은 토큰을 여기로 보낸다.
 * 토큰은 회원번호 확인에만 쓰고 저장하지 않는다.
 */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return new NextResponse(null, { status: 403 });
  if (missingSettings().length > 0 || !process.env.KAKAO_APP_ID) return new NextResponse(null, { status: 503 });

  const body = (await request.json().catch(() => null)) as { accessToken?: unknown } | null;
  const accessToken = body?.accessToken;
  if (typeof accessToken !== "string" || accessToken.length === 0 || accessToken.length > 512) {
    return new NextResponse(null, { status: 400 });
  }

  let kakaoId: string;
  try {
    kakaoId = await identifyAppToken(accessToken);
  } catch (error) {
    console.error("앱 카카오 로그인 확인 실패", error);
    return new NextResponse(null, { status: 401 });
  }
  const response = new NextResponse(null, { status: 204 });
  await logIn(request, response, kakaoId);
  return response;
}
