import type { NextRequest } from "next/server";
import { REPORTER } from "@/lib/reports";
import { hasDatabase, query } from "@/server/db";

/**
 * 앱이 자기 제보 번호로 받은 보상을 묻는다. 지금 이어지는 광고 없는 기간 중 가장 늦게 끝나는 때를 돌려준다.
 * 제보 번호는 휴대폰에만 있는 무작위 값이라, 번호를 모르면 남의 보상을 알 수 없다.
 */
export async function POST(request: NextRequest) {
  const input = (await request.json().catch(() => null)) as { reporter?: unknown } | null;
  const reporter = typeof input?.reporter === "string" && REPORTER.test(input.reporter) ? input.reporter : null;
  if (!reporter) return Response.json({ error: "잘못된 요청이에요." }, { status: 400 });
  if (!hasDatabase()) return Response.json({ adFreeUntil: null });
  const [row] = await query<{ until: Date | null }>(
    "select max(reward_until) until from reports where reporter = $1 and reward_until > now()",
    [reporter],
  );
  return Response.json(
    { adFreeUntil: row?.until ? new Date(row.until).toISOString() : null },
    { headers: { "cache-control": "no-store" } },
  );
}
