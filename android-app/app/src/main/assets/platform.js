// 자동 응모 확인 화면이 쓰는 앱 기능. 확장 프로그램의 platform.js와 같은 이름의 함수를 제공한다.
(() => {
  const waiting = new Map();
  let lastId = 0;

  DangcheomgakApp.onmessage = ({ data }) => {
    const { id, value, error } = JSON.parse(data);
    const { resolve, reject } = waiting.get(id);
    waiting.delete(id);
    if (error === undefined) resolve(value);
    else reject(new Error(error));
  };

  const call = (type, data = {}) =>
    new Promise((resolve, reject) => {
      lastId += 1;
      waiting.set(lastId, { resolve, reject });
      DangcheomgakApp.postMessage(JSON.stringify({ id: lastId, type, ...data }));
    });

  globalThis.Platform = {
    load: (eventId) => call("load", { eventId }),
    allow: async () => true,
    apply: (event, values, key) => call("apply", { values, key }),
    goHome: () => call("home"),
  };
})();
