import { useSyncExternalStore } from "react";

/** 연결된 확장 프로그램의 버전. 연결되지 않았으면 빈 문자열 */
let version = "";

function subscribe(listener: () => void) {
  const onConnected = (event: Event) => {
    // 0.1.0은 버전을 알려 주지 않았다.
    version = (event as CustomEvent<string | null>).detail ?? "0.1.0";
    listener();
  };
  window.addEventListener("dangcheomgak:connected", onConnected);
  window.dispatchEvent(new CustomEvent("dangcheomgak:ping"));
  return () => window.removeEventListener("dangcheomgak:connected", onConnected);
}

const useVersion = () => useSyncExternalStore(subscribe, () => version, () => "");

/** 이 브라우저에 확장 프로그램이 연결돼 있는지 여부 */
/** 당첨각 앱 안에서는 앱이 같은 일을 하므로 연결된 것으로 본다. */
export const useExtensionConnected = () => {
  const isApp = useIsApp();
  return useVersion() !== "" || isApp;
};

/** 자동 응모는 0.2.0부터 된다. */
export const useCanAutoApply = () => {
  const isApp = useIsApp();
  return !["", "0.1.0"].includes(useVersion()) || isApp;
};

export const openAutoApply = (id: string) =>
  window.dispatchEvent(new CustomEvent("dangcheomgak:apply", { detail: id }));

const subscribeNothing = () => () => {};

/** 당첨각 앱 안에서 열렸는지 여부. 앱은 User-Agent에 이름을 덧붙인다. */
export const useIsApp = () =>
  useSyncExternalStore(subscribeNothing, () => navigator.userAgent.includes("DangcheomgakApp"), () => false);
