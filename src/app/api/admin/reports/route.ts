import { connection, type NextRequest } from "next/server";
import { REWARD_DAYS, REWARD_MAX_DAYS, type Report } from "@/lib/reports";
import { checkAdmin } from "@/server/admin";
import { query } from "@/server/db";

type Row = {
  id: string; kind: Report["kind"]; event_id: string | null; reason: string | null; body: string | null; url: string | null;
  log: unknown; app_version: string | null; device: string | null; status: Report["status"]; created_at: Date;
  reporter: string | null; reward_until: Date | null;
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
    rewardable: row.kind === "event-submit" && row.reporter !== null,
    rewardUntil: row.reward_until ? new Date(row.reward_until).toISOString() : null,
  }));
  return Response.json({ reports }, { headers: { "cache-control": "no-store" } });
}

/**
 * 처리 완료로 바꾸거나 되돌린다. reward: true면 이벤트 제보를 보낸 휴대폰에 광고 없는 기간을 주고 처리 완료로 바꾼다.
 * 이미 광고 없는 기간이면 그 뒤로 늘린다(최대 REWARD_MAX_DAYS일). 앱은 api/rewards로 확인해 스스로 켠다.
 */
export async function PATCH(request: NextRequest) {
  // checkAdmin이 다른 사이트에서 온 변경 요청을 막는다.
  if (!(await checkAdmin(request))) return Response.json({ error: "관리자만 바꿀 수 있어요." }, { status: 401 });
  const input = (await request.json().catch(() => null)) as { id?: unknown; status?: unknown; reward?: unknown } | null;
  const id = typeof input?.id === "string" && /^\d+$/.test(input.id) ? input.id : null;
  if (id && input?.reward === true) return reward(id);
  const status = input?.status === "done" || input?.status === "open" ? input.status : null;
  if (!id || !status) return Response.json({ error: "잘못된 요청이에요." }, { status: 400 });
  await query("update reports set status = $2 where id = $1", [id, status]);
  return Response.json({ ok: true });
}

async function reward(id: string) {
  const [report] = await query<{ kind: string; reporter: string | null; reward_until: Date | null }>(
    "select kind, reporter, reward_until from reports where id = $1",
    [id],
  );
  if (!report || report.kind !== "event-submit" || !report.reporter) {
    return Response.json({ error: "앱에서 보낸 이벤트 제보만 보상을 줄 수 있어요." }, { status: 400 });
  }
  if (report.reward_until) return Response.json({ error: "이미 보상을 줬어요." }, { status: 409 });
  // 끝나는 때는 한국 시간 자정이다. 지금 쉬는 기간이 없으면 오늘부터 세어 REWARD_DAYS일째 밤 12시,
  // 이미 광고 없는 기간이면 그 끝에 REWARD_DAYS일을 더한다. 남은 기간은 REWARD_MAX_DAYS일을 넘지 않는다.
  const [row] = await query<{ reward_until: Date; capped: boolean }>(
    `with current as (
       select max(reward_until) until from reports where reporter = $2 and reward_until > now()
     ), next as (
       select coalesce(
         (select until + make_interval(days => $3) from current where until is not null),
         (date_trunc('day', now() at time zone 'Asia/Seoul') + make_interval(days => $3 + 1)) at time zone 'Asia/Seoul'
       ) until
     ), limited as (
       select least(until, (date_trunc('day', now() at time zone 'Asia/Seoul') + make_interval(days => $4 + 1)) at time zone 'Asia/Seoul') until,
              until > (date_trunc('day', now() at time zone 'Asia/Seoul') + make_interval(days => $4 + 1)) at time zone 'Asia/Seoul' capped
       from next
     )
     update reports set rewarded_at = now(), reward_until = limited.until, status = 'done'
     from limited where reports.id = $1
     returning reports.reward_until, limited.capped`,
    [id, report.reporter, REWARD_DAYS, REWARD_MAX_DAYS],
  );
  return Response.json({ ok: true, rewardUntil: new Date(row.reward_until).toISOString(), capped: row.capped });
}
