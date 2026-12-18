// 당첨각 사이트에서만 실행된다. 확장 프로그램의 bridge.js와 같은 신호를 앱과 주고받는다.
(() => {
  if (window !== window.top) return;
  const send = (message) => DangcheomgakApp.postMessage(JSON.stringify(message));
  const announce = () => {
    window.dispatchEvent(new CustomEvent("dangcheomgak:connected", { detail: "0.7.2" }));
    send({ type: "ready" });
  };
  window.addEventListener("dangcheomgak:ping", announce);
  // 0.6.1부터: 사이트의 '앱 업데이트' 버튼
  window.addEventListener("dangcheomgak:update", () => send({ type: "update" }));
  window.addEventListener("dangcheomgak:apply", ({ detail }) => send({ type: "apply", id: String(detail) }));
})();
