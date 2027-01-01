// 자동 응모 확인 화면이 쓰는 앱 기능. 확장 프로그램의 platform.js와 같은 이름의 함수를 제공한다.
(() => {
  const waiting = new Map();
  let lastId = 0;

  DangcheomgakApp.onmessage = ({ data }) => {
    const { id, value, error, stopped } = JSON.parse(data);
    const { resolve, reject } = waiting.get(id);
    waiting.delete(id);
    if (error === undefined) resolve(value);
    // stopped: 사용자가 이벤트 페이지를 닫아 멈췄다. 한 번에 응모 중이면 남은 이벤트도 멈춘다.
    else reject(Object.assign(new Error(error), { stopped: stopped === true }));
  };

  const call = (type, data = {}) =>
    new Promise((resolve, reject) => {
      lastId += 1;
      waiting.set(lastId, { resolve, reject });
      DangcheomgakApp.postMessage(JSON.stringify({ id: lastId, type, ...data }));
    });

  // 주관식 칸에 사용자가 직접 쓴 글자가 있는지. 뒤로 가기로 나갈 때 앱이 확인하고 '쓴 답이 사라져요'를 묻는다.
  // input 이벤트는 사용자가 쓸 때만 나서, 내 정보로 미리 채운 칸은 세지 않는다. 응모를 시작하면 다 쓴 것이니 지운다.
  window.__dangcheomgakTyped = false;
  document.addEventListener(
    "input",
    ({ target }) => {
      if (target.matches?.("input[type=text], textarea") && target.value.trim()) window.__dangcheomgakTyped = true;
    },
    true,
  );

  globalThis.Platform = {
    load: (eventId) => call("load", { eventId }),
    // 한 번에 응모: 사이트가 고른 이벤트들과 내 정보, 누구로 응모할지, 이미 제출한 기록
    loadBulk: () => call("loadBulk"),
    // 남은 자동 응모 횟수가 없으면 보상형 광고를 보여 준다. 끝까지 보지 않으면 그 이유로 거절한다.
    allow: () => call("ad"),
    // count건을 응모할 때 광고가 어떻게 나오는지 알리는 말 { title, detail }. 광고 없는 빌드와 테스터 휴대폰은 null
    adNoticeFor: async (count) => {
      const { enabled, credits, perView, promo, adFreeUntil } = await call("adStatus");
      if (!enabled) {
        if (!adFreeUntil) return null;
        // 끝나는 때는 자정이라 그 순간은 빼고 마지막 날을 보여 준다.
        const last = new Date(adFreeUntil - 1).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "short" });
        return { icon: "🎁", title: `${last.replace(/\s*\((.)\)$/, "($1)")}까지 광고 없이 응모해요`, detail: "이벤트 제보 보상이에요. 고마워요!" };
      }
      const offer = `${promo ? `${promo} ` : ""}광고 1번에 ${perView}건까지 자동 응모돼요.`;
      if (credits >= count) return { icon: "🎟️", title: `남은 횟수로 응모해요`, detail: `광고를 보고 받은 자동 응모 ${credits}번 중 ${count}번을 써요. 광고는 나오지 않아요.` };
      const ads = Math.ceil((count - credits) / perView);
      const title = count === 1 ? "응모 전에 짧은 광고가 1번 나와요" : `광고 ${ads}번 보고 ${count}건 응모해요`;
      const used = credits > 0 ? ` 남은 ${credits}번을 먼저 써요.` : "";
      return { title, detail: `${offer}${used} 광고 수익은 당첨각 운영에 쓰여요.` };
    },
    apply: (event, values, key) => {
      window.__dangcheomgakTyped = false;
      return call("apply", { eventId: event.id, values, key });
    },
    // 전에 제출한 이벤트가 실제로는 접수됐다고 사용자가 확인했다. 응모 완료 탭으로 옮긴다.
    markAccepted: (event, key) => call("accepted", { eventId: event.id, key }),
    goHome: () => call("home"),
    // '먼저 할 일'(채널 구독, 팔로우 등)의 페이지를 유튜브·인스타그램 앱이나 브라우저로 연다.
    open: (url) => call("open", { url }),
    // 답변 모음 글을 받는다. requests: [{ eventId, questionIds, person }]. 앱이 이 휴대폰의 무작위 번호를 붙여 사이트에 묻는다.
    claimAnswers: (requests) => call("claimAnswers", { requests }),
    // 제출 직전에 답변 모음 칸에 넣은 글을 알린다(1.1.0부터). 돌려주는 것: { 이벤트 id: [다른 사람에게 간 칸 id] }
    settleAnswers: (items) => call("settleAnswers", { items }),
    // 자동 응모 실패를 알린다. 앱이 단계와 열려 있던 페이지 주소를 덧붙여 사이트로 보낸다.
    report: (report) => call("report", { report }),
  };
})();
