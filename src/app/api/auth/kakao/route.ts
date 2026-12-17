import { NextResponse, type NextRequest } from "next/server";
import { missingSettings } from "@/server/db";
import { redirectToKakao } from "@/server/kakao";

export function GET(request: NextRequest) {
  if (missingSettings().length > 0) return NextResponse.redirect(new URL("/account#unavailable", request.nextUrl));
  return redirectToKakao(request, "login");
}
