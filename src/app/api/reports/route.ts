import { createHash } from "node:crypto";
import { after, type NextRequest } from "next/server";
import { EVENT_PROBLEMS, REPORT_KINDS, REPORTER, type ReportKind } from "@/lib/reports";
import { getCatalog } from "@/server/catalog";
import { hasDatabase, query } from "@/server/db";
import { mailReport } from "@/server/report-mail";

/** 한 사람(하루 단위 IP 해시)이 한 시간에 보낼 수 있는 제보 수 */
const PER_HOUR = 20;

const text = (value: unknown, max: number) =>
  typeof value === "string" && value.trim() ? value.trim().slice(0, max) : null;

function webUrl(value: unknown) {
  const raw = text(value, 1000);
  if (!raw) return null;
  // 공유하기로 받은 글에는 주소 앞뒤에 다른 말이 붙어 있기도 하다.
  const found = raw.match(/https?:\/\/\S+/)?.[0] ?? (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(raw) ? `https://${raw}` : null);
  try {
    const url = new URL(found ?? "");
    return url.protocol === "https:" || url.protocol === "http:" ? url.href.slice(0, 500) : null;
  } catch {
    return null;
  }
}

/** 주소를 비교할 때 앞의 www., 끝의 /, # 뒤는 무시한다. */
const sameUrl = (a: string, b: string) => {
  const key = (value: string) => {
    try {
      const url = new URL(value);
      return `${url.host.replace(/^www\./, "")}${url.pathname.replace(/\/$/, "")}${url.search}`;
    } catch {
      return value;
    }
  };
  return key(a) === key(b);
};

/**
 * 이용자 제보를 받는다. 앱 화면(같은 사이트)과 앱의 자동 응모 화면(앱이 직접 보낸다)에서 온다.
 * 이름·연락처는 받지 않는다. 앱 버전과 휴대폰 모델명은 User-Agent에서 읽는다.
 */
export async function POST(request: NextRequest) {
  if (!hasDatabase()) return Response.json({ error: "지금은 제보를 받을 수 없어요." }, { status: 503 });
  // 다른 사이트에서 보낸 요청은 막는다. 앱이 직접 보낼 때는 Origin이 없다.
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return new Response(null, { status: 403 });

  const input = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const kind = input?.kind as ReportKind;
  if (!input || !Object.hasOwn(REPORT_KINDS, kind)) return Response.json({ error: "제보 종류가 올바르지 않아요." }, { status: 400 });

  const catalog = await getCatalog();
  const eventId = text(input.eventId, 100);
  const event = eventId ? catalog.find(({ id }) => id === eventId) : undefined;
  const reason = text(input.reason, 40);
  const body = text(input.body, 1000);
  const url = webUrl(input.url);
  const log = input.log === undefined ? null : JSON.stringify(input.log).slice(0, 8000);
  // 앱이 만든 무작위 제보 번호. 이벤트 제보를 등록하면 이 번호로 광고 없는 기간을 준다(api/rewards).
  const reporter = kind === "event-submit" && typeof input.reporter === "string" && REPORTER.test(input.reporter) ? input.reporter : null;

  if (kind === "event-problem") {
    if (!event) return Response.json({ error: "어떤 이벤트인지 알 수 없어요." }, { status: 400 });
    if (!EVENT_PROBLEMS.some(({ id }) => id === reason)) return Response.json({ error: "문제를 골라 주세요." }, { status: 400 });
    if (reason === "other" && !body) return Response.json({ error: "어떤 문제인지 적어 주세요." }, { status: 400 });
  }
  if (kind === "event-submit") {
    if (!url) return Response.json({ error: "이벤트 주소를 넣어 주세요." }, { status: 400 });
    const known = catalog.find((item) => [item.url, item.applyUrl].some((value) => value && sameUrl(value, url)));
    if (known) return Response.json({ ok: true, duplicate: known.title });
  }
  if (kind === "apply-failure" && !log && !body) return Response.json({ error: "보낼 기록이 없어요." }, { status: 400 });

  // IP는 그날의 날짜와 섞은 해시로만 남긴다. 다음 날에는 같은 사람인지 알 수 없다.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const day = new Date().toISOString().slice(0, 10);
  const sender = createHash("sha256").update(`${day}:${ip}`).digest("hex").slice(0, 24);
  const [{ recent }] = await query<{ recent: string }>(
    "select count(*) recent from reports where sender = $1 and created_at > now() - interval '1 hour'",
    [sender],
  );
  if (Number(recent) >= PER_HOUR) return Response.json({ error: "제보를 너무 많이 보냈어요. 잠시 뒤에 다시 보내 주세요." }, { status: 429 });

  const agent = request.headers.get("user-agent") ?? "";
  const appVersion = agent.match(/DangcheomgakApp\/([\w.-]+)/)?.[1]?.slice(0, 20) ?? null;
  const device = agent.match(/Android [\d.]+; ([^;)]+)/)?.[1]?.trim().slice(0, 40) ?? null;
  await query(
    `insert into reports (kind, event_id, reason, body, url, log, app_version, device, sender, reporter)
     values ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10)`,
    [kind, event?.id ?? eventId, reason, body, url, log, appVersion, device, sender, reporter],
  );
  // 관리자에게 메일로 알린다. 응답을 늦추지 않게 응답한 뒤 보낸다.
  after(() =>
    mailReport({
      kind, eventTitle: event?.title, eventId: event?.id ?? eventId, reason, body, url, log, appVersion, device,
      rewardable: reporter !== null,
    }),
  );
  // 1년 지난 제보는 지운다(개인정보처리방침).
  await query("delete from reports where created_at < now() - interval '1 year'");
  return Response.json({ ok: true });
}
