import { createSign } from "node:crypto";

/**
 * 새 이벤트 푸시(FCM HTTP v1). 앱은 new-events 주제를 구독하고, 받은 data 메시지로 알림을 직접 띄운다(PushService.kt).
 * FCM_SERVICE_ACCOUNT에 Firebase 서비스 계정 키(JSON 전체)가 있어야 보낸다. 없으면 아무것도 하지 않는다.
 * 기기 토큰은 받지도 저장하지도 않는다.
 */
const TOPIC = "new-events";

type ServiceAccount = { project_id: string; client_email: string; private_key: string };

function readAccount(): ServiceAccount | null {
  const raw = process.env.FCM_SERVICE_ACCOUNT;
  if (!raw) return null;
  try {
    const account = JSON.parse(raw) as ServiceAccount;
    return account.project_id && account.client_email && account.private_key ? account : null;
  } catch {
    return null;
  }
}

const base64url = (value: string | Buffer) => Buffer.from(value).toString("base64url");

/** 서비스 계정으로 FCM 보내기용 접근 토큰을 받는다. */
async function accessToken(account: ServiceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(
    JSON.stringify({
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/firebase.messaging",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 600,
    }),
  );
  const signature = createSign("RSA-SHA256").update(`${header}.${claims}`).sign(account.private_key);
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claims}.${base64url(signature)}`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`토큰 응답 ${response.status}`);
  return ((await response.json()) as { access_token: string }).access_token;
}

/**
 * 새로 올린 이벤트를 알린다. 알림에는 제목만 쓰므로 id와 제목만 보낸다.
 * 결과: sent(보냄), skipped(키가 없거나 보낼 이벤트가 없음), failed(오류 문구)
 */
export async function pushNewEvents(events: { id: string; title: string }[]): Promise<"sent" | "skipped" | string> {
  const account = readAccount();
  if (!account || events.length === 0) return "skipped";
  try {
    const token = await accessToken(account);
    // FCM data 메시지는 4KB까지다. 알림에는 앞의 세 개만 보이므로 넉넉히 잘라 보낸다.
    const payload = JSON.stringify(events.slice(0, 20).map(({ id, title }) => ({ id, title: title.slice(0, 80) })));
    const response = await fetch(`https://fcm.googleapis.com/v1/projects/${account.project_id}/messages:send`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({
        message: {
          topic: TOPIC,
          data: { events: payload },
          // 앱이 꺼져 있어도 바로 깨워서 알림을 띄우게 한다. 하루 안에 전하지 못하면 버린다(한 시간마다 확인이 대신 알린다).
          android: { priority: "HIGH", ttl: "86400s" },
        },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return `FCM 응답 ${response.status}: ${(await response.text()).slice(0, 200)}`;
    return "sent";
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}
