// 당첨각 사이트에서만 실행된다. 확장 프로그램의 bridge.js와 같은 신호를 앱과 주고받는다.
(() => {
  if (window !== window.top) return;
  const send = (message) => DangcheomgakApp.postMessage(JSON.stringify(message));
  const announce = () => {
    window.dispatchEvent(new CustomEvent("dangcheomgak:connected", { detail: "0.7.3" }));
    send({ type: "ready" });
  };
  window.addEventListener("dangcheomgak:ping", announce);
  // 0.6.1부터: 사이트의 '앱 업데이트' 버튼
  window.addEventListener("dangcheomgak:update", () => send({ type: "update" }));
  // 0.7.4부터: 계정 화면의 테스터 코드. 코드가 없으면 상태만 묻는다.
  window.addEventListener("dangcheomgak:tester", ({ detail }) =>
    send(typeof detail?.code === "string" ? { type: "tester", code: detail.code } : { type: "tester" }),
  );
  window.addEventListener("dangcheomgak:apply", ({ detail }) => send({ type: "apply", id: String(detail) }));
})();
