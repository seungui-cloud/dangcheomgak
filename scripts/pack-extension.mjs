// 배포용 확장 프로그램 묶음을 만든다.
//   npm run pack:extension
// 주소가 바뀌면: SITE_URL=https://새주소 npm run pack:extension
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const site = new URL(process.env.SITE_URL ?? "https://dangcheomgak.vercel.app").origin;
const work = mkdtempSync(join(tmpdir(), "dangcheomgak-"));
const output = resolve("public/dangcheomgak-extension.zip");

cpSync("extension", work, { recursive: true });
const manifest = JSON.parse(readFileSync(join(work, "manifest.json"), "utf8"));
manifest.content_scripts[0].matches = [`${site}/*`];
manifest.host_permissions = [`${site}/*`, ...manifest.host_permissions.slice(1)];
writeFileSync(join(work, "manifest.json"), JSON.stringify(manifest, null, 2));
writeFileSync(join(work, "config.js"), `globalThis.SITE_URL = ${JSON.stringify(site)};\n`);

rmSync(output, { force: true });
execFileSync("zip", ["-qr", output, "."], { cwd: work });
rmSync(work, { recursive: true });
console.log(`${site} 용 확장 프로그램을 만들었습니다: ${output}`);
