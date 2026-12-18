import { useSyncExternalStore } from "react";
import type { Companion, Profile, Records, Status } from "./types";

/** 브라우저(localStorage)에만 저장하는 작은 저장소. 서버로는 아무것도 보내지 않는다. */
function createStore<T>(key: string, parse: (raw: string | null) => T) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cached: T;

  const read = () => {
    const raw = localStorage.getItem(key);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cached = parse(raw);
    }
    return cached;
  };
  const notify = () => listeners.forEach((listener) => listener());
  const subscribe = (listener: () => void) => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) listener();
    };
    listeners.add(listener);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  return {
    read,
    write(value: T) {
      localStorage.setItem(key, JSON.stringify(value));
      notify();
    },
    clear() {
      localStorage.removeItem(key);
      notify();
    },
    /** 서버 렌더링 중에는 undefined */
    use: () => useSyncExternalStore<T | undefined>(subscribe, read, () => undefined),
  };
}

function parseJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** 이벤트별 응모 상태. 기록이 없으면 "응모 전"이다. */
const records = createStore<Records>("dangcheomgak.records", (raw) => {
  const value = parseJson(raw);
  if (!value || typeof value !== "object") return {};
  // 로그인 기능 이전에는 상태 글자만 저장했다.
  return Object.fromEntries(
    Object.entries(value).map(([id, record]) => [id, typeof record === "string" ? { status: record, at: 0 } : record]),
  ) as Records;
});

export const useRecords = records.use;
export const readRecords = records.read;
export const writeRecords = records.write;
export const clearRecords = records.clear;
export const setStatus = (id: string, status: Status) =>
  records.write({ ...records.read(), [id]: { status, at: Date.now() } });

/** 나. 함께 응모할 사람은 저장할 때 만든 무작위 id로 구분한다. */
export const ME = "me";

/** 사람별 응모 기록의 키: 나는 이벤트 id, 함께 응모할 사람은 '이벤트 id:사람 id'. 확장·앱도 같은 키를 쓴다. */
export const recordKey = (eventId: string, personId: string) => (personId === ME ? eventId : `${eventId}:${personId}`);

/** 메인과 상세 화면에서 지금 누구 기준으로 보고 있는지 */
const person = createStore<string>("dangcheomgak.person", (raw) => {
  const value = parseJson(raw);
  return typeof value === "string" ? value : ME;
});
export const usePersonId = person.use;
export const choosePerson = (id: string) => person.write(id);

// 이전 이름(응모메이트)으로 저장한 내 정보를 옮긴다. 정식 공개 전에 지워도 된다.
if (typeof window !== "undefined") {
  const old = localStorage.getItem("eungmo.profile");
  if (old && !localStorage.getItem("dangcheomgak.profile")) localStorage.setItem("dangcheomgak.profile", old);
  localStorage.removeItem("eungmo.profile");
}

const profile = createStore<Profile | null>(
  "dangcheomgak.profile",
  (raw) => parseJson(raw) as Profile | null,
);

export const useProfile = profile.use;
export function saveProfile(value: Profile) {
  profile.write(value);
  window.dispatchEvent(new CustomEvent("dangcheomgak:profile-saved"));
}
export function deleteProfile() {
  profile.clear();
  window.dispatchEvent(new CustomEvent("dangcheomgak:profile-deleted"));
}

const companions = createStore<Companion[]>("dangcheomgak.companions", (raw) => {
  const value = parseJson(raw);
  return Array.isArray(value) ? (value as Companion[]) : [];
});

export const useCompanions = companions.use;
/** 함께 응모할 사람 목록을 저장한다. 확장 프로그램도 내 정보와 같은 신호로 다시 읽어 간다. */
export function saveCompanions(value: Companion[]) {
  companions.write(value);
  window.dispatchEvent(new CustomEvent("dangcheomgak:profile-saved"));
}
