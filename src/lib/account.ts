import { useSyncExternalStore } from "react";
import { clearRecords, readRecords, setStatus, writeRecords } from "./store";
import type { Records, Status } from "./types";

type Account = { status: "loading" | "guest" | "member"; available: boolean };
type SyncResponse = { available: boolean; accountId: string | null; records?: Records };

/** 이 브라우저의 기록이 어느 계정 것인지. 로그인한 적이 없으면 비어 있다. */
const OWNER_KEY = "dangcheomgak.owner";
const LOADING: Account = { status: "loading", available: false };

let account = LOADING;
const listeners = new Set<() => void>();

function update(next: Account) {
  account = next;
  listeners.forEach((listener) => listener());
}

function merge(local: Records, remote: Records): Records {
  const merged = { ...remote };
  for (const [id, record] of Object.entries(local)) {
    if (!merged[id] || record.at > merged[id].at) merged[id] = record;
  }
  return merged;
}

async function syncOnce() {
  const owner = localStorage.getItem(OWNER_KEY);
  const response = await fetch("/api/records", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ owner, records: readRecords() }),
  });
  if (!response.ok) throw new Error(`기록 동기화 응답 ${response.status}`);
  const { available, accountId, records = {} } = (await response.json()) as SyncResponse;

  if (accountId) {
    const isSameOwner = !owner || owner === accountId;
    writeRecords(isSameOwner ? merge(readRecords(), records) : records);
    localStorage.setItem(OWNER_KEY, accountId);
  }
  update({ status: accountId ? "member" : "guest", available });
}

let running: Promise<void> | null = null;
let again = false;

/** 실패해도 기록은 브라우저에 남아 있고, 다음 동기화 때 다시 보낸다. */
function sync(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = syncOnce()
    .catch((error) => {
      console.warn("참여 기록을 동기화하지 못했습니다.", error);
      if (account.status === "loading") update({ status: "guest", available: false });
    })
    .finally(() => {
      running = null;
      if (again) {
        again = false;
        void sync();
      }
    });
  return running;
}

export function startSync() {
  const onVisible = () => {
    if (document.visibilityState === "visible" && account.status === "member") void sync();
  };
  // 확장 프로그램이 자동 응모를 마쳤다고 알려 준다.
  const onApplied = (event: Event) => {
    changeStatus((event as CustomEvent<string>).detail, "applied");
    event.preventDefault();
  };
  void sync();
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("dangcheomgak:applied", onApplied);
  window.dispatchEvent(new CustomEvent("dangcheomgak:ping"));
  return () => {
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("dangcheomgak:applied", onApplied);
  };
}

export function changeStatus(id: string, status: Status) {
  setStatus(id, status);
  if (account.status === "member") void sync();
}

export async function logout() {
  await running;
  const response = await fetch("/api/auth/logout", { method: "POST" });
  if (!response.ok) throw new Error(`로그아웃 응답 ${response.status}`);
  // 함께 쓰는 컴퓨터에 기록이 남지 않게 한다. 서버에는 그대로 있다.
  clearRecords();
  localStorage.removeItem(OWNER_KEY);
  update({ ...account, status: "guest" });
}

/** 탈퇴한 뒤 이 브라우저의 기록을 비회원 기록으로 돌린다. */
export const forgetOwner = () => localStorage.removeItem(OWNER_KEY);

export const useAccount = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => account,
    () => LOADING,
  );
