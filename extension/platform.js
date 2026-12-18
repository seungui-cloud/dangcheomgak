// 자동 응모 확인 화면이 쓰는 Chrome 기능. 앱에는 같은 이름의 다른 파일이 있다.
/** 탭에서 해당 사이트의 페이지가 다 열릴 때까지 기다린다. */
function whenLoaded(tabId, origin, timeout, failure) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => finish(reject, new Error(failure)), timeout);
    const onUpdated = (id, info, tab) =>
      id === tabId && info.status === "complete" && tab.url?.startsWith(`${origin}/`) && finish(resolve);
    const onRemoved = (id) => id === tabId && finish(reject, new Error("이벤트 페이지가 닫혀서 멈췄어요. 접수됐는지 확인하지 못했어요."));
    function finish(settle, value) {
      clearTimeout(timer);
      chrome.tabs.onUpdated.removeListener(onUpdated);
      chrome.tabs.onRemoved.removeListener(onRemoved);
      settle(value);
    }
    chrome.tabs.onUpdated.addListener(onUpdated);
    chrome.tabs.onRemoved.addListener(onRemoved);
  });
}

function askResult(tabId) {
  return new Promise((resolve) => {
    chrome.runtime.onMessage.addListener(function onMessage(message, sender) {
      if (message?.type !== "apply-result" || sender.tab?.id !== tabId) return;
      chrome.runtime.onMessage.removeListener(onMessage);
      resolve(message.accepted === true);
    });
    chrome.scripting.executeScript({ target: { tabId }, files: ["result-bar.js"] });
  });
}

async function showSelf() {
  const self = await chrome.tabs.getCurrent();
  await chrome.tabs.update(self.id, { active: true });
}

async function apply(event, values) {
  const { origin } = new URL(event.url);
  const tab = await chrome.tabs.create({ url: "about:blank", active: true });
  const opened = whenLoaded(tab.id, origin, 30_000, "이벤트 페이지가 열리지 않았어요. 제출하지 않았어요.");
  await chrome.tabs.update(tab.id, { url: event.url });
  await opened;

  const target = { tabId: tab.id };
  await chrome.scripting.executeScript({ target, files: ["recipe-runner.js"] });
  const [{ result }] = await chrome.scripting.executeScript({
    target,
    func: (recipe, data) => globalThis.DangcheomgakRecipe.fill(recipe, data),
    args: [event.auto.recipe, values],
  });
  if (!result?.filled) throw new Error(`${result?.problem ?? "폼을 채우다가 문제가 생겼어요."} 제출하지 않았어요.`);

  // 제출을 시도한 순간부터는 중복 응모를 막기 위해 기록해 둔다.
  const { submitted = [] } = await chrome.storage.local.get("submitted");
  await chrome.storage.local.set({ submitted: [...new Set([...submitted, event.id])] });
  const { recipe } = event.auto;
  if (recipe.confirm) {
    // 사용자는 확인 화면에서 이미 응모에 동의했다. 설명서에 적힌 문구의 확인 창 한 번만 대신 누른다.
    await chrome.scripting.executeScript({ target, world: "MAIN", func: acceptConfirmOnce, args: [recipe.confirm] });
  }
  const finished = recipe.done
    ? null
    : whenLoaded(tab.id, origin, 120_000, "제출 결과를 확인하지 못했어요. 이벤트 페이지에서 접수됐는지 직접 확인해 주세요.");
  await chrome.scripting.executeScript({
    target,
    func: (recipe) => globalThis.DangcheomgakRecipe.submit(recipe),
    args: [recipe],
  });
  const accepted = recipe.done ? await waitDone(tab.id, recipe) : (await finished, await askResult(tab.id));
  if (accepted) {
    const { applied = [] } = await chrome.storage.local.get("applied");
    await chrome.storage.local.set({ applied: [...new Set([...applied, event.id])] });
  }
  return accepted;
}

/** 페이지에서 실행된다. 정확히 같은 문구의 확인 창 한 번만 '확인'으로 답하고, 나머지는 원래대로 띄운다. */
function acceptConfirmOnce(expected) {
  const original = window.confirm;
  window.confirm = function (message) {
    if (String(message) !== expected) return original.call(window, message);
    window.confirm = original;
    return true;
  };
}

/** 페이지 이동 없이 접수 안내가 나타나는 폼. 안내가 보이면 접수된 것으로 본다. */
async function waitDone(tabId, recipe) {
  for (let i = 0; i < 60; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const [{ result } = {}] = await chrome.scripting
      .executeScript({ target: { tabId }, func: (recipe) => globalThis.DangcheomgakRecipe?.isDone(recipe), args: [recipe] })
      .catch(() => []);
    if (result?.done) return true;
  }
  throw new Error("접수 안내가 보이지 않았어요. 이벤트 페이지에서 접수됐는지 직접 확인해 주세요.");
}

globalThis.Platform = {
  async load(eventId) {
    const [response, { profile, submitted = [] }] = await Promise.all([
      fetch(`${SITE_URL}/events.json`, { cache: "no-store" }),
      chrome.storage.local.get(["profile", "submitted"]),
    ]);
    if (!response.ok) throw new Error("이벤트 정보를 불러오지 못했어요.");
    const event = (await response.json()).find(({ id, url }) => id === eventId && url.startsWith("https://"));
    return { event, profile, submitted: submitted.includes(eventId) };
  },
  allow: (event) => chrome.permissions.request({ origins: [`${new URL(event.url).origin}/*`] }),
  /** 입력하고 제출한 뒤, 접수됐다고 사용자가 답하면 true를 돌려준다. */
  apply: (event, values) => apply(event, values).finally(showSelf),
  goHome() {
    location.href = SITE_URL;
  },
};
