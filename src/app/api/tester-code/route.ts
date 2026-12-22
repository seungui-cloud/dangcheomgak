import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * 테스터 코드: 지인 테스터는 앱에서 코드를 넣으면 광고 없이 쓴다.
 * 코드는 Vercel 환경 변수 TESTER_CODES(쉼표로 여러 개)에만 둔다. 저장소, 앱, 응답에는 남기지 않는다.
 * 코드가 맞으면 코드 대신 토큰을 돌려주고, 앱은 그 토큰만 저장해 가끔 다시 확인한다.
 * TESTER_CODES를 바꾸면 이미 나간 토큰도 모두 무효가 된다.
 */
const normalize = (value: string) => value.normalize("NFC").replace(/\s+/g, "");

function codes() {
  const raw = process.env.TESTER_CODES ?? "";
  return { raw, list: raw.split(",").map(normalize).filter(Boolean) };
}

const tokenOf = (secret: string, code: string) => createHmac("sha256", secret).update(code).digest("base64url");

function same(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** { code }를 보내면 { valid, token }, { token }을 보내면 { valid } */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { code?: unknown; token?: unknown } | null;
  const { raw, list } = codes();
  if (typeof body?.code === "string") {
    const code = normalize(body.code.slice(0, 200));
    const match = list.find((item) => same(item, code));
    return Response.json(match ? { valid: true, token: tokenOf(raw, match) } : { valid: false });
  }
  if (typeof body?.token === "string") {
    const token = body.token;
    return Response.json({ valid: list.some((item) => same(tokenOf(raw, item), token)) });
  }
  return Response.json({ valid: false }, { status: 400 });
}
