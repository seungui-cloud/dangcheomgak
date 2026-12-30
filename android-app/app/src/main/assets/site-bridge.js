// 당첨각 사이트에서만 실행된다. 확장 프로그램의 bridge.js와 같은 신호를 앱과 주고받는다.
(() => {
  if (window !== window.top) return;
  const send = (message) => DangcheomgakApp.postMessage(JSON.stringify(message));
  const announce = () => {
    window.dispatchEvent(new CustomEvent("dangcheomgak:connected", { detail: "__APP_VERSION__" }));
    send({ type: "ready" });
  };
  window.addEventListener("dangcheomgak:ping", announce);
  // 0.6.1부터: 사이트의 '앱 업데이트' 버튼
  window.addEventListener("dangcheomgak:update", () => send({ type: "update" }));
  // 0.8.0부터: 계정 화면의 테스터 코드. 코드가 없으면 상태만 묻는다.
  window.addEventListener("dangcheomgak:tester", ({ detail }) =>
    send(typeof detail?.code === "string" ? { type: "tester", code: detail.code } : { type: "tester" }),
  );
  // 0.8.5부터: 이벤트 제보 보상. sending이면 제보 번호를 받아 함께 보낸다. 답은 dangcheomgak:reporter-state
  window.addEventListener("dangcheomgak:reporter", ({ detail }) => send({ type: "reporter", sending: detail?.sending === true }));
  window.addEventListener("dangcheomgak:apply", ({ detail }) => send({ type: "apply", id: String(detail) }));
  // 0.8.0부터: 자동 응모할 수 있는 이벤트를 한 번에 응모
  // 1.0.1부터: 옮기기 코드 복사(답은 dangcheomgak:copied), 사이트 APK를 Play 판으로 옮기기
  window.addEventListener("dangcheomgak:copy", ({ detail }) => {
    if (typeof detail?.text === "string") send({ type: "copy", text: detail.text });
  });
  window.addEventListener("dangcheomgak:move-to-play", () => send({ type: "moveToPlay" }));
  window.addEventListener("dangcheomgak:bulk-apply", ({ detail }) => {
    if (Array.isArray(detail?.ids)) send({ type: "bulk", ids: detail.ids.map(String), person: String(detail.person ?? "me") });
  });
})();
