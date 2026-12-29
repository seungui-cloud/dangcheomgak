// 같은 이벤트가 두 번 올라갔을 때 DB에만 있는 쪽을 지우고, 그 응모 기록을 남길 쪽으로 옮긴다.
//   npm run events:merge -- 지울id=남길id [지울id=남길id ...]          기록 수만 본다(바꾸지 않음)
//   npm run events:merge -- 지울id=남길id --yes                         실제로 합친다
// 관리자 토큰은 publish-events와 같이 ADMIN_TOKEN 환경 변수나 .env.local에서 읽는다.
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const apply = args.includes("--yes");
const siteIndex = args.indexOf("--site");
const site = new URL(siteIndex >= 0 ? args[siteIndex + 1] : "https://dangcheomgak.vercel.app");
if (site.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(site.hostname)) {
  console.error("관리자 토큰은 https 주소로만 보냅니다.");
  process.exit(1);
}
const merge = args
  .filter((arg, index) => arg.includes("=") && args[index - 1] !== "--site")
  .map((arg) => {
    const [from, to] = arg.split("=");
    return { from, to };
  });
if (merge.length === 0) {
  console.error("사용: npm run events:merge -- 지울id=남길id [--yes]");
  process.exit(1);
}

function readToken() {
  if (process.env.ADMIN_TOKEN) return process.env.ADMIN_TOKEN;
  try {
    const line = readFileSync(new URL("../.env.local", import.meta.url), "utf8")
      .split("\n")
      .find((row) => row.startsWith("ADMIN_TOKEN="));
    return line?.slice("ADMIN_TOKEN=".length).trim().replace(/^["']|["']$/g, "");
  } catch {
    return undefined;
  }
}
const token = readToken();
if (!token) {
  console.error("ADMIN_TOKEN이 없습니다. .env.local에 ADMIN_TOKEN=... 한 줄을 넣어 주세요.");
  process.exit(1);
}

const response = await fetch(new URL("/api/admin/events", site), {
  method: "DELETE",
  headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
  body: JSON.stringify({ merge, dryRun: !apply }),
});
const result = await response.json().catch(() => ({ error: `응답 ${response.status}` }));
if (!response.ok) {
  console.error(result.error ?? `응답 ${response.status}`);
  for (const problem of result.problems ?? []) console.error(`- ${problem}`);
  process.exit(1);
}
const show = (counts) =>
  Object.entries(counts)
    .map(([status, { records, users }]) => `${status} ${records}건(계정 ${users})`)
    .join(", ") || "기록 없음";
for (const { from, to, before, after } of result.results) {
  console.log(`${from} → ${to}`);
  console.log(`  지울 쪽: ${show(before.from)}`);
  console.log(`  남길 쪽: ${show(before.to)}`);
  if (after) console.log(`  합친 뒤 남길 쪽: ${show(after.to)}`);
}
console.log(result.applied ? "합쳤습니다." : "아직 바꾸지 않았습니다. 합치려면 끝에 --yes를 붙이세요.");
