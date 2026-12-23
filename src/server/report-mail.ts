import nodemailer from "nodemailer";
import { EVENT_PROBLEMS, REPORT_KINDS, type ReportKind } from "@/lib/reports";
import { query } from "./db";

/** 한 시간에 보내는 알림 메일 수. 넘으면 메일만 건너뛰고 제보는 관리 화면에 그대로 쌓인다. */
const MAILS_PER_HOUR = 30;
const SITE = "https://dangcheomgak.vercel.app";

type Mail = {
  kind: ReportKind;
  eventTitle?: string;
  eventId?: string | null;
  reason?: string | null;
  body?: string | null;
  url?: string | null;
  log?: string | null;
  appVersion?: string | null;
  device?: string | null;
  rewardable: boolean;
};

/**
 * 새 제보를 관리자 메일로 알린다. Gmail 계정(REPORT_SMTP_USER)이 앱 비밀번호(REPORT_SMTP_PASS)로 받는 주소(REPORT_NOTIFY_EMAIL)에 보낸다.
 * 셋 다 Vercel 환경 변수에만 두고 저장소에는 남기지 않는다. 하나라도 없으면 보내지 않는다. 이름·연락처는 원래 제보에 없다.
 * 알림이 실패해도 제보는 이미 저장됐으니 기록만 남긴다.
 */
export async function mailReport(mail: Mail) {
  const user = process.env.REPORT_SMTP_USER;
  const pass = process.env.REPORT_SMTP_PASS;
  const to = process.env.REPORT_NOTIFY_EMAIL;
  if (!user || !pass || !to) return;
  try {
    const [{ recent }] = await query<{ recent: string }>(
      "select count(*) recent from reports where created_at > now() - interval '1 hour'",
    );
    if (Number(recent) > MAILS_PER_HOUR) return;

    const reason = EVENT_PROBLEMS.find(({ id }) => id === mail.reason);
    const what = reason ? `${reason.emoji} ${reason.label}` : REPORT_KINDS[mail.kind];
    const subject = `[당첨각 제보] ${what}${mail.eventTitle ? ` · ${mail.eventTitle}` : mail.url ? ` · ${mail.url}` : ""}`.slice(0, 150);
    const lines = [
      `종류: ${REPORT_KINDS[mail.kind]}${reason ? ` (${reason.label})` : ""}`,
      mail.eventTitle || mail.eventId ? `이벤트: ${mail.eventTitle ?? ""} ${mail.eventId ? `(${mail.eventId})` : ""}`.trim() : "",
      mail.url ? `주소: ${mail.url}` : "",
      mail.body ? `내용:\n${mail.body}` : "",
      mail.log ? `실패 기록:\n${mail.log.slice(0, 2000)}` : "",
      mail.appVersion || mail.device ? `앱: ${mail.appVersion ?? "-"} · ${mail.device ?? "-"}` : "",
      mail.rewardable ? "🎁 앱에서 보낸 이벤트 제보예요. 등록하면 관리 화면에서 보상을 줄 수 있어요." : "",
      "",
      `관리 화면: ${SITE}/admin`,
    ].filter((line, index, all) => line !== "" || index === all.length - 2);
    // REPORT_SMTP_HOST·PORT는 시험할 때 가짜 메일 서버로 보내는 데만 쓴다.
    const port = Number(process.env.REPORT_SMTP_PORT ?? 465);
    const transport = nodemailer.createTransport({
      host: process.env.REPORT_SMTP_HOST ?? "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 10_000,
      socketTimeout: 10_000,
    });
    await transport.sendMail({ from: `당첨각 제보 <${user}>`, to, subject, text: lines.join("\n") });
  } catch (error) {
    console.error("제보 알림 메일을 보내지 못했습니다.", error);
  }
}
