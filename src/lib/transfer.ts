import { readRecords, saveCompanions, saveProfile, writeRecords } from "./store";
import type { Companion, Profile, Records } from "./types";

/**
 * 옮기기 코드: 이 휴대폰에만 있는 내 정보·함께 응모할 사람·응모 기록을 다른 앱(사이트 APK → Play 판, 새 휴대폰)으로
 * 옮길 때 쓰는 글자. 서버로 보내지 않고 사용자가 복사해서 새 앱에 붙여 넣는다.
 * 모양: "당첨각옮기기:" + JSON을 UTF-8 → base64url로 바꾼 것.
 */
const PREFIX = "당첨각옮기기:";
const VERSION = 1;

/** 옮겨 온 정보를 저장한 뒤 알리는 이벤트. 내 정보 화면이 입력 칸을 새로 만든다. */
export const TRANSFERRED_EVENT = "dangcheomgak:transferred";

type Bundle = { v: number; profile: Profile | null; companions: Companion[]; records: Records };

const readJson = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
};

const toBase64Url = (text: string) => {
  let binary = "";
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromBase64Url = (code: string) => {
  const binary = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
};

/** 옮길 것이 하나도 없으면 null */
export function makeTransferCode(): string | null {
  const profile = readJson("dangcheomgak.profile") as Profile | null;
  const companions = readJson("dangcheomgak.companions");
  const records = readRecords();
  const bundle: Bundle = {
    v: VERSION,
    profile: profile && typeof profile === "object" ? profile : null,
    companions: Array.isArray(companions) ? (companions as Companion[]) : [],
    records,
  };
  if (!bundle.profile && bundle.companions.length === 0 && Object.keys(records).length === 0) return null;
  return PREFIX + toBase64Url(JSON.stringify(bundle));
}

export type TransferPreview = {
  bundle: Bundle;
  /** 옮겨 올 내 정보의 이름(없으면 빈 글자) */
  name: string;
  companions: number;
  records: number;
};

/** 붙여 넣은 글에서 옮기기 코드를 읽는다. 앞뒤에 다른 글(메신저 안내 등)이 붙어 있어도 된다. 알아볼 수 없으면 null */
export function readTransferCode(text: string): TransferPreview | null {
  const start = text.indexOf(PREFIX);
  if (start < 0) return null;
  const code = /^[A-Za-z0-9_-]+/.exec(text.slice(start + PREFIX.length).replace(/\s+/g, ""))?.[0];
  if (!code) return null;
  try {
    const value = JSON.parse(fromBase64Url(code)) as Partial<Bundle>;
    if (value?.v !== VERSION) return null;
    const profile = value.profile && typeof value.profile === "object" ? value.profile : null;
    const companions = Array.isArray(value.companions)
      ? value.companions.filter((person) => person && typeof person.id === "string" && typeof person.name === "string")
      : [];
    const records = value.records && typeof value.records === "object" ? value.records : {};
    return {
      bundle: { v: VERSION, profile, companions, records },
      name: typeof profile?.name === "string" ? profile.name : "",
      companions: companions.length,
      records: Object.keys(records).length,
    };
  } catch {
    return null;
  }
}

/**
 * 옮겨 온 정보를 저장한다. 내 정보와 함께 응모할 사람은 옮겨 온 것으로 바꾸고(옮겨 온 쪽에 없으면 지금 것을 둔다),
 * 응모 기록은 합치되 같은 이벤트면 더 나중 기록을 남긴다.
 */
export function applyTransfer({ bundle }: TransferPreview) {
  if (bundle.profile) saveProfile(bundle.profile);
  if (bundle.companions.length > 0) saveCompanions(bundle.companions);
  const merged: Records = { ...readRecords() };
  for (const [key, record] of Object.entries(bundle.records)) {
    if (!record || typeof record !== "object") continue;
    const mine = merged[key];
    if (!mine || (record.at ?? 0) >= (mine.at ?? 0)) merged[key] = record;
  }
  writeRecords(merged);
  window.dispatchEvent(new Event(TRANSFERRED_EVENT));
}

/** 사이트에서 받은 APK(1.0.1부터)는 User-Agent에 이 표시를 붙인다. Play 판에는 없다. */
export const isSiteApk = () => typeof navigator !== "undefined" && navigator.userAgent.includes("DangcheomgakSite");

/**
 * 글을 클립보드에 복사한다. 사이트 APK 1.0.1부터는 앱이 '민감한 내용'으로 표시해 복사하고(dangcheomgak:copy),
 * 그 밖에는 브라우저 클립보드를 쓴다. 둘 다 안 되면 false: 화면에 코드를 보여 주고 직접 복사하게 한다.
 */
export async function copyText(text: string): Promise<boolean> {
  if (isSiteApk()) {
    const copied = await new Promise<boolean>((resolve) => {
      const done = (event: Event) => {
        window.removeEventListener("dangcheomgak:copied", done);
        resolve((event as CustomEvent<{ ok?: boolean }>).detail?.ok === true);
      };
      window.addEventListener("dangcheomgak:copied", done);
      window.dispatchEvent(new CustomEvent("dangcheomgak:copy", { detail: { text } }));
      setTimeout(() => {
        window.removeEventListener("dangcheomgak:copied", done);
        resolve(false);
      }, 1500);
    });
    if (copied) return true;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** 사이트 APK에서만: Play 스토어의 당첨각 화면을 열고 그 위에 이 앱 삭제 확인을 띄운다(1.0.1부터). */
export const moveToPlay = () => window.dispatchEvent(new CustomEvent("dangcheomgak:move-to-play"));
