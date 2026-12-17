import { NextResponse, type NextRequest } from "next/server";
import { redirectToKakao } from "@/server/kakao";
import { getUserId, isSameOrigin } from "@/server/session";

/** 본인 확인을 위해 카카오 인증을 한 번 더 거친 뒤 콜백에서 삭제한다. */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return new NextResponse(null, { status: 403 });
  if (!(await getUserId(request))) return NextResponse.redirect(new URL("/account", request.nextUrl), 303);
  return redirectToKakao(request, "delete");
}
