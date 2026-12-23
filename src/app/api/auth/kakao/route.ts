import { NextResponse, type NextRequest } from "next/server";
import { missingSettings } from "@/server/db";
import { redirectToKakao } from "@/server/kakao";

export function GET(request: NextRequest) {
  // ?to=admin이면 로그인한 뒤 관리 화면으로 돌아간다.
  const admin = request.nextUrl.searchParams.get("to") === "admin";
  if (missingSettings().length > 0)
    return NextResponse.redirect(new URL(admin ? "/admin#unavailable" : "/account#unavailable", request.nextUrl));
  return redirectToKakao(request, admin ? "admin" : "login");
}
