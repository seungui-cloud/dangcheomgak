import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { NextRequest } from "next/server";
import { checkAdmin } from "@/server/admin";

/**
 * 관리 화면 옆에 이벤트 페이지를 띄우기 위한 도우미. 관리자만 쓴다.
 * - mode=check: 그 페이지가 다른 화면 안에 띄워지는 것을 막는지(X-Frame-Options, CSP frame-ancestors) 알려 준다.
 * - 그 밖: 막는 사이트를 위해 서버가 받아 온 읽기용 사본. 스크립트를 빼고, 브라우저가 sandbox로 열어
 *   사본 안의 어떤 것도 실행되거나 이 사이트의 로그인 정보에 닿지 않는다.
 * 사내망 주소로 요청을 보내는 데 쓰이지 않도록 공개 인터넷 주소만 받는다.
 */
export async function GET(request: NextRequest) {
  if (!(await checkAdmin(request))) return new Response("관리자만 쓸 수 있어요.", { status: 401 });
  const params = request.nextUrl.searchParams;
  let fetched: Fetched;
  try {
    fetched = await fetchPublic(params.get("url") ?? "");
  } catch (error) {
    const text = (error as Error).message;
    return params.get("mode") === "check"
      ? Response.json({ error: text }, { status: 400, headers: { "cache-control": "no-store" } })
      : new Response(page(`<p>페이지를 불러오지 못했어요: ${escapeHtml(text)}</p>`), { status: 400, headers: COPY_HEADERS });
  }
  if (params.get("mode") === "check") {
    return Response.json(
      { url: fetched.url, framable: framable(fetched.headers), title: titleOf(fetched.html) },
      { headers: { "cache-control": "no-store" } },
    );
  }
  return new Response(copyOf(fetched.html, fetched.url), { headers: COPY_HEADERS });
}

type Fetched = { url: string; headers: Headers; html: string };

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_REDIRECTS = 5;

/** 사본은 스크립트·폼·팝업을 모두 막은 sandbox로만 열린다. 이 사이트 안의 틀에서만 보인다. */
const COPY_HEADERS = {
  "content-type": "text/html; charset=utf-8",
  "content-security-policy": "sandbox; script-src 'none'; object-src 'none'; frame-ancestors 'self'",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "cache-control": "no-store",
};

async function fetchPublic(raw: string): Promise<Fetched> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("주소가 올바르지 않아요.");
  }
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("http나 https 주소만 열 수 있어요.");
    if (url.username || url.password) throw new Error("주소에 계정 정보가 있으면 열 수 없어요.");
    await assertPublicHost(url.hostname);
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
        "accept-language": "ko-KR,ko;q=0.9",
      },
    });
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      url = new URL(location, url);
      continue;
    }
    if (!response.ok) throw new Error(`사이트가 ${response.status} 응답을 줬어요.`);
    const type = response.headers.get("content-type") ?? "";
    if (type && !/html|xml/i.test(type)) throw new Error("웹 페이지가 아니에요.");
    const bytes = await readLimited(response);
    return { url: url.href, headers: response.headers, html: decode(bytes, type) };
  }
  throw new Error("다른 주소로 너무 여러 번 넘어가요.");
}

/** 사내망·자기 자신을 가리키는 주소는 막는다. 이름은 실제로 가리키는 IP까지 확인한다. */
async function assertPublicHost(hostname: string) {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new Error("공개된 인터넷 주소만 열 수 있어요.");
  }
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true }).catch(() => [])).map((item) => item.address);
  if (addresses.length === 0) throw new Error("사이트 주소를 찾지 못했어요.");
  if (addresses.some(isPrivate)) throw new Error("공개된 인터넷 주소만 열 수 있어요.");
}

function isPrivate(address: string) {
  const v4 = address.startsWith("::ffff:") ? address.slice(7) : address;
  if (isIP(v4) === 4) {
    const [a, b] = v4.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19)) || a >= 224
    );
  }
  const v6 = address.toLowerCase();
  return v6 === "::" || v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80");
}

async function readLimited(response: Response) {
  const reader = response.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new Error("페이지가 너무 커요.");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

/** 공공기관 사이트는 EUC-KR이 많다. 응답 머리말, 없으면 문서 앞부분의 meta charset을 따른다. */
function decode(bytes: Uint8Array, type: string) {
  const head = new TextDecoder("latin1").decode(bytes.slice(0, 4096));
  const charset = (/charset=["']?([\w-]+)/i.exec(type) ?? /<meta[^>]+charset=["']?([\w-]+)/i.exec(head))?.[1] ?? "utf-8";
  try {
    return new TextDecoder(charset.toLowerCase()).decode(bytes);
  } catch {
    return new TextDecoder("utf-8").decode(bytes);
  }
}

/** 다른 사이트 안에 띄우는 것을 막지 않는지 */
function framable(headers: Headers) {
  if (headers.get("x-frame-options")) return false;
  const ancestors = /frame-ancestors([^;]*)/i.exec(headers.get("content-security-policy") ?? "")?.[1].trim();
  return ancestors === undefined || ancestors.split(/\s+/).includes("*");
}

const titleOf = (html: string) =>
  decodeEntities(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1].replace(/\s+/g, " ").trim() ?? "");

/** 읽기용 사본: 스크립트와 자동 이동을 빼고, 그림·스타일이 원래 사이트에서 오도록 base를 단다. */
function copyOf(html: string, url: string) {
  const body = html
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<meta[^>]+http-equiv=["']?(refresh|content-type|content-security-policy)[^>]*>/gi, "")
    .replace(/<meta[^>]+charset=[^>]*>/gi, "")
    .replace(/<base\b[^>]*>/gi, "");
  const head = `<meta charset="utf-8"><base href="${escapeHtml(url)}">`;
  return /<head[^>]*>/i.test(body) ? body.replace(/<head[^>]*>/i, (tag) => `${tag}${head}`) : `${head}${body}`;
}

const page = (body: string) => `<!doctype html><meta charset="utf-8"><body style="font:14px sans-serif;padding:16px">${body}`;

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

const decodeEntities = (text: string) =>
  text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
