import { connection, type NextRequest } from "next/server";
import type { Report } from "@/lib/reports";
import { checkAdmin } from "@/server/admin";
import { query } from "@/server/db";

type Row = {
  id: string; kind: Report["kind"]; event_id: string | null; reason: string | null; body: string | null; url: string | null;
  log: unknown; app_version: string | null; device: string | null; status: Report["status"]; created_at: Date;
};

/** 관리 화면: 처리 안 한 제보 전부와 최근 처리한 제보 50건 */
export async function GET(request: NextRequest) {
  await connection();
  if (!(await checkAdmin(request))) return Response.json({ error: "관리자만 볼 수 있어요." }, { status: 401 });
  const rows = await query<Row>(
    `(select * from reports where status = 'open' order by created_at desc)
     union all
     (select * from reports where status = 'done' order by created_at desc limit 50)`,
  );
  const reports: Report[] = rows.map((row) => ({
    id: String(row.id), kind: row.kind, eventId: row.event_id, reason: row.reason, body: row.body, url: row.url,
    log: row.log, appVersion: row.app_version, device: row.device, status: row.status, createdAt: new Date(row.created_at).toISOString(),
  }));
  return Response.json({ reports }, { headers: { "cache-control": "no-store" } });
}

/** 처리 완료로 바꾸거나 되돌린다. */
export async function PATCH(request: NextRequest) {
  // checkAdmin이 다른 사이트에서 온 변경 요청을 막는다.
  if (!(await checkAdmin(request))) return Response.json({ error: "관리자만 바꿀 수 있어요." }, { status: 401 });
  const input = (await request.json().catch(() => null)) as { id?: unknown; status?: unknown } | null;
  const id = typeof input?.id === "string" && /^\d+$/.test(input.id) ? input.id : null;
  const status = input?.status === "done" || input?.status === "open" ? input.status : null;
  if (!id || !status) return Response.json({ error: "잘못된 요청이에요." }, { status: 400 });
  await query("update reports set status = $2 where id = $1", [id, status]);
  return Response.json({ ok: true });
}
