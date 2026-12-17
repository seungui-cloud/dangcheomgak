import { useSyncExternalStore } from "react";

let connected = false;

function subscribe(listener: () => void) {
  const onConnected = () => {
    connected = true;
    listener();
  };
  window.addEventListener("dangcheomgak:connected", onConnected);
  window.dispatchEvent(new CustomEvent("dangcheomgak:ping"));
  return () => window.removeEventListener("dangcheomgak:connected", onConnected);
}

/** 이 브라우저에 확장 프로그램이 연결돼 있는지 여부 */
export const useExtensionConnected = () =>
  useSyncExternalStore(subscribe, () => connected, () => false);
