import { NextResponse, type NextRequest } from "next/server";
import { endSession, isSameOrigin } from "@/server/session";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return new NextResponse(null, { status: 403 });
  const response = new NextResponse(null, { status: 204 });
  await endSession(request, response);
  return response;
}
