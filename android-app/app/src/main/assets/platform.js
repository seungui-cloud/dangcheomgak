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

  globalThis.Platform = {
    load: (eventId) => call("load", { eventId }),
    // 한 번에 응모: 사이트가 고른 이벤트들과 내 정보, 누구로 응모할지, 이미 제출한 기록
    loadBulk: () => call("loadBulk"),
    // 남은 자동 응모 횟수가 없으면 보상형 광고를 보여 준다. 끝까지 보지 않으면 그 이유로 거절한다.
    allow: () => call("ad"),
    // count건을 응모할 때 광고가 어떻게 나오는지 알리는 말. 광고 없는 빌드와 테스터 휴대폰은 빈 글자
    adNoticeFor: async (count) => {
      const { enabled, credits, perView, promo } = await call("adStatus");
      if (!enabled) return "";
      const offer = `${promo ? `${promo} ` : ""}광고 1번에 자동 응모 ${perView}건까지 할 수 있어요.`;
      if (credits >= count) return `광고 없이 자동 응모할 수 있는 횟수가 ${credits}번 남았어요.`;
      const ads = Math.ceil((count - credits) / perView);
      if (count === 1) return `응모를 시작할 때 짧은 광고가 한 번 나와요. ${offer} 광고 수익은 당첨각 운영에 쓰여요.`;
      return `${offer} 이번 ${count}건에는 광고가 ${ads}번 나와요${credits > 0 ? `(남은 횟수 ${credits}번 먼저 사용)` : ""}. 광고 수익은 당첨각 운영에 쓰여요.`;
    },
    apply: (event, values, key) => call("apply", { eventId: event.id, values, key }),
    goHome: () => call("home"),
  };
})();
