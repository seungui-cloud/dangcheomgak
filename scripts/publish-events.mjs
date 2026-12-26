// src/data/events.ts의 이벤트를 배포 없이 운영 사이트에 올린다.
// 자동 응모(auto.recipe)가 있는 새 이벤트는 올리기 전에 에뮬레이터의 실제 앱으로 점검한다: npm run events:preview -- <id>
//   npm run events:publish            바뀔 내용만 보여 준다(아무것도 바꾸지 않음)
//   npm run events:publish -- --yes   실제로 올린다
// 관리자 토큰은 환경 변수 ADMIN_TOKEN이나 .env.local의 ADMIN_TOKEN=에서 읽고, 화면에 출력하지 않는다.
// 다른 주소에 올릴 때(테스트): --site http://localhost:3211
// 몇 건만 올릴 때: --only id1,id2 (올리지 않은 이벤트는 DB에 그대로 남는다. 밤에 새 이벤트 알림 없이 기존 이벤트만 고칠 때 쓴다)
// 관리 화면(/admin)에서 고친 이벤트는 덮어쓰지 않고 '건너뜀'으로 알려 준다. 그래도 덮어쓰려면 --overwrite-admin
import { readFileSync } from "node:fs";
import { CATALOG } from "../src/data/events.ts";
import { checkCatalog } from "../src/lib/event-check.ts";

const args = process.argv.slice(2);
const apply = args.includes("--yes");
const overwriteAdmin = args.includes("--overwrite-admin");
const onlyIndex = args.indexOf("--only");
const only = onlyIndex >= 0 ? new Set(args[onlyIndex + 1]?.split(",").filter(Boolean)) : null;
const EVENTS = only ? CATALOG.filter(({ id }) => only.has(id)) : CATALOG;
if (only && EVENTS.length !== only.size) {
  console.error(`events.ts에 없는 id가 있습니다: ${[...only].filter((id) => !EVENTS.some((event) => event.id === id)).join(", ")}`);
  process.exit(1);
}
const siteIndex = args.indexOf("--site");
const site = new URL(siteIndex >= 0 ? args[siteIndex + 1] : "https://dangcheomgak.vercel.app");
if (site.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(site.hostname)) {
  console.error("관리자 토큰은 https 주소로만 보냅니다.");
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

const problems = checkCatalog(CATALOG);
if (problems.length > 0) {
  console.error(`형식이 맞지 않는 이벤트가 있어 올리지 않습니다.\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
const token = readToken();
if (!token) {
  console.error("ADMIN_TOKEN이 없습니다. .env.local에 ADMIN_TOKEN=... 한 줄을 넣어 주세요(Vercel 환경 변수와 같은 값).");
  process.exit(1);
}

async function send(dryRun) {
  const response = await fetch(new URL("/api/admin/events", site), {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ events: EVENTS, dryRun, overwriteAdmin }),
  });
  const result = await response.json().catch(() => ({ error: `응답 ${response.status}` }));
  if (!response.ok) {
    console.error(`${site.origin}: ${result.error ?? `응답 ${response.status}`}`);
    for (const problem of result.problems ?? []) console.error(`- ${problem}`);
    process.exit(1);
  }
  return result;
}

const preview = await send(true);
console.log(`${site.origin} 기준`);
for (const { id, title } of preview.added) console.log(`  추가  ${title} (${id})`);
for (const { id, title, keys } of preview.updated) console.log(`  변경  ${title} (${id}): ${keys.join(", ")}`);
for (const { id, title } of preview.skipped ?? []) console.log(`  건너뜀  ${title} (${id}): 관리 화면에서 고친 이벤트`);
console.log(`추가 ${preview.added.length}건, 변경 ${preview.updated.length}건, 그대로 ${preview.unchanged}건`);
// 자동 응모로 새로 올리거나 응모 방법(auto)을 바꾼 이벤트는 실제 앱에서 점검했는지 다시 알려 준다.
const autoChanged = [...preview.added, ...preview.updated.filter(({ keys }) => keys.includes("auto"))]
  .filter(({ id }) => CATALOG.find((event) => event.id === id)?.auto?.recipe);
if (autoChanged.length && !apply) {
  console.log(`자동 응모 ${autoChanged.length}건은 올리기 전에 앱으로 점검해 주세요: npm run events:preview -- ${autoChanged.map(({ id }) => id).join(" ")}`);
}
if (preview.skipped?.length)
  console.log(`관리 화면에서 고친 ${preview.skipped.length}건은 덮어쓰지 않았습니다. 코드 내용으로 덮어쓰려면 --overwrite-admin을 붙이세요.`);

if (preview.added.length + preview.updated.length === 0) {
  console.log("올릴 것이 없습니다.");
} else if (!apply) {
  console.log(`아직 올리지 않았습니다. 올리려면: npm run events:publish -- --yes${overwriteAdmin ? " --overwrite-admin" : ""}`);
} else {
  const result = await send(false);
  console.log(result.applied ? "올렸습니다. 사이트와 앱에 바로 반영됩니다." : "바뀐 것이 없어 올리지 않았습니다.");
  if (result.push === "sent") console.log("새 이벤트를 앱에 푸시로 알렸습니다.");
  else if (result.push === "night") console.log("밤이라 푸시는 보내지 않았습니다. 앱이 아침 8시 뒤 첫 확인 때 알립니다.");
  else if (result.push && result.push !== "skipped") console.log(`푸시를 보내지 못했습니다: ${result.push} (앱은 한 시간 안에 스스로 확인합니다)`);
}
