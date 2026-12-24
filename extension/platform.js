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

/** manual이면 사용자가 직접 제출하는 폼(채우고 멈추기)이라 안내 문구가 다르다. */
function askResult(tabId, manual = false) {
  return new Promise((resolve) => {
    const done = (accepted) => {
      chrome.runtime.onMessage.removeListener(onMessage);
      chrome.tabs.onRemoved.removeListener(onRemoved);
      chrome.tabs.onUpdated.removeListener(onUpdated);
      resolve(accepted);
    };
    const show = () =>
      chrome.scripting
        .executeScript({ target: { tabId }, func: (value) => (globalThis.dangcheomgakManual = value), args: [manual] })
        .then(() => chrome.scripting.executeScript({ target: { tabId }, files: ["result-bar.js"] }))
        .catch(() => {});
    // 사용자가 직접 제출하면 페이지가 바뀌어 막대가 사라진다. 새 페이지에도 다시 띄운다.
    const onUpdated = (id, info) => id === tabId && info.status === "complete" && manual && show();
    function onMessage(message, sender) {
      if (message?.type === "apply-result" && sender.tab?.id === tabId) done(message.accepted === true);
    }
    // 답하지 않고 페이지를 닫으면 접수되지 않은 것으로 본다.
    const onRemoved = (id) => id === tabId && done(false);
    chrome.runtime.onMessage.addListener(onMessage);
    chrome.tabs.onRemoved.addListener(onRemoved);
    chrome.tabs.onUpdated.addListener(onUpdated);
    show();
  });
}

async function showSelf() {
  const self = await chrome.tabs.getCurrent();
  await chrome.tabs.update(self.id, { active: true });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/**
 * 이벤트 페이지가 열린 뒤 제출하기까지 기다리는 시간. 네이버 폼은 너무 빨리 내면 거절하고, 문항이 많을수록 더 기다려야 하는 것으로 보인다.
 * 채울 칸 하나에 1.5초, 적어도 5초, 길어도 30초. 앱의 ApplyActivity.minSubmitMillis와 같다. 바꾸면 둘 다 바꾼다.
 */
const minSubmitMs = (recipe) =>
  Math.min(30_000, Math.max(5_000, [...(recipe.pages ?? []), recipe].reduce((sum, screen) => sum + screen.fields.length, 0) * 1_500));
/** 다시 낼 수 있는 거절(네이버 폼 INVALID_PARAM)을 받았을 때 다시 내 보는 횟수. n번째는 5×n초 더 기다린다. */
// 너무 빨리 낸 응답을 거르는 거절(네이버 INVALID_PARAM)은 다시 내지 않고 사용자가 직접 내게 한다. 앱의 ApplyActivity.RETRIES와 같다.
const RETRIES = 0;
const REJECTED_MESSAGE = "이벤트 페이지가 제출을 거절했어요. 이벤트 페이지에서 다시 제출해 보거나 접수됐는지 직접 확인해 주세요.";
const formUrl = (event) => event.auto.recipe.url ?? event.url;

/** 탭에 실행기를 넣고 함수를 부른다. 페이지가 바뀌는 중이면 undefined */
async function run(tabId, name, ...args) {
  try {
    await chrome.scripting.executeScript({ target: { tabId }, files: ["recipe-runner.js"] });
    const [{ result } = {}] = await chrome.scripting.executeScript({
      target: { tabId },
      func: (name, args) => globalThis.DangcheomgakRecipe[name](...args),
      args: [name, args],
    });
    return result;
  } catch {
    return undefined;
  }
}

/**
 * 앞 화면에서 '다음'을 누른 뒤, 다른 화면이 나올 때까지 기다린다.
 * 채우고 멈추기 폼은 처음에 로그인 화면이 먼저 나올 수 있어, 사용자가 로그인할 시간을 5분 준다.
 */
async function waitScreen(tabId, recipe, previous) {
  const tries = recipe.stopBeforeSubmit && previous < 0 ? 600 : 30;
  for (let i = 0; i < tries; i += 1) {
    if (!(await chrome.tabs.get(tabId).catch(() => null))) {
      throw new Error("이벤트 페이지가 닫혀서 멈췄어요. 제출하지 않았어요.");
    }
    const found = await run(tabId, "which", recipe);
    if (found && found.screen >= 0 && found.screen !== previous) return found;
    await sleep(500);
  }
  throw new Error(
    previous < 0
      ? "응모 폼을 찾지 못했어요. 마감됐거나 페이지가 바뀌었을 수 있어요. 제출하지 않았어요."
      : "다음 화면으로 넘어가지 못했어요. 제출하지 않았어요.",
  );
}

/** 화면을 차례로 채우고 '다음'을 눌러, 마지막 화면까지 채운다. */
async function fillAll(tabId, recipe, values) {
  let previous = -1;
  for (let step = 0; step < 20; step += 1) {
    const { screen, last } = await waitScreen(tabId, recipe, previous);
    const result = await run(tabId, "fill", recipe, values, screen);
    if (!result?.filled) throw new Error(`${result?.problem ?? "폼을 채우다가 문제가 생겼어요."} 제출하지 않았어요.`);
    if (screen === last) return;
    // 선택 표시가 늦게 바뀌는 폼(구글 폼)을 위해 잠깐 기다린 뒤 확인하고 누른다.
    await sleep(500);
    const pressed = await run(tabId, "next", recipe, screen, values);
    if (!pressed?.pressed) throw new Error(`${pressed?.problem ?? "다음 버튼을 찾지 못했어요."} 제출하지 않았어요.`);
    previous = screen;
    await sleep(800);
  }
  throw new Error("응모 화면이 너무 많아요. 제출하지 않았어요.");
}

async function apply(event, values, key) {
  const { origin } = new URL(formUrl(event));
  const tab = await chrome.tabs.create({ url: "about:blank", active: true });
  const opened = whenLoaded(tab.id, origin, 30_000, "이벤트 페이지가 열리지 않았어요. 제출하지 않았어요.");
  await chrome.tabs.update(tab.id, { url: formUrl(event) });
  // 채우고 멈추기 폼은 로그인 화면으로 먼저 갈 수 있어, 폼이 보일 때까지 waitScreen이 기다린다.
  if (event.auto.recipe.stopBeforeSubmit) opened.catch(() => {});
  else await opened;
  const openedAt = Date.now();

  const target = { tabId: tab.id };
  await fillAll(tab.id, event.auto.recipe, values);

  // 채우고 멈추기: 남은 칸과 제출은 사용자가 직접 하고, 제출했는지 알려 준다.
  if (event.auto.recipe.stopBeforeSubmit) {
    const accepted = await askResult(tab.id, true);
    if (accepted) await record(event, key);
    return accepted;
  }

  // 제출을 시도한 순간부터는 중복 응모를 막기 위해 기록해 둔다.
  await markSubmitted(event, key);
  const { recipe } = event.auto;
  const finished = recipe.done
    ? null
    : whenLoaded(tab.id, origin, 120_000, "제출 결과를 확인하지 못했어요. 이벤트 페이지에서 접수됐는지 직접 확인해 주세요.");
  let startedAt = openedAt;
  let accepted;
  for (let attempt = 0; ; attempt += 1) {
    // 페이지가 열린 지 몇 초 안에 내면 거절하는 폼이 있다(네이버 폼: "설문 상태가 변경되어"). 문항 수만큼 기다린다.
    await sleep(Math.max(500, minSubmitMs(recipe) - (Date.now() - startedAt)));
    if (recipe.confirm) {
      // 사용자는 확인 화면에서 이미 응모에 동의했다. 설명서에 적힌 문구의 확인 창 한 번만 대신 누른다(다시 낼 때마다 한 번).
      await chrome.scripting.executeScript({ target, world: "MAIN", func: acceptConfirmOnce, args: [recipe.confirm] });
    }
    const pressed = await run(tab.id, "submit", recipe, values);
    if (!pressed?.pressed) throw new Error(`${pressed?.problem ?? "제출 버튼을 찾지 못했어요."} 제출하지 않았어요.`);
    if (!recipe.done) {
      accepted = (await finished, await askResult(tab.id));
      break;
    }
    const result = await waitDone(tab.id, recipe);
    if (result.done) {
      accepted = true;
      break;
    }
    // 거절당했다. 다시 낼 수 있는 거절이면 알림 창을 닫고(설문을 새로 불러온다) 조금 더 기다렸다가 처음부터 다시 채워 낸다.
    if (!result.retriable || attempt >= RETRIES || !(await run(tab.id, "dismissRejected"))?.dismissed) {
      throw new Error(`${REJECTED_MESSAGE}${result.rejectedText ? ` (페이지 안내: ${result.rejectedText})` : ""}`);
    }
    await sleep(5_000 * (attempt + 1));
    startedAt = Date.now();
    await fillAll(tab.id, recipe, values);
  }
  if (accepted) await record(event, key);
  return accepted;
}

/** 이 이벤트의 사람별 키(이벤트 id 또는 id:사람). 다른 이벤트의 키는 받지 않는다. */
const personKey = (event, key) => (key === event.id || key?.startsWith(`${event.id}:`) ? key : event.id);

async function markSubmitted(event, key) {
  const { submitted = [] } = await chrome.storage.local.get("submitted");
  await chrome.storage.local.set({ submitted: [...new Set([...submitted, personKey(event, key)])] });
}

/** 접수된 응모를 남긴다. 누구로 응모했는지 사이트가 알 수 있게 사람까지 담은 키로 남긴다. */
async function record(event, key) {
  await markSubmitted(event, key);
  const { applied = [] } = await chrome.storage.local.get("applied");
  await chrome.storage.local.set({ applied: [...new Set([...applied, personKey(event, key)])] });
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

/**
 * 접수 안내가 보이면 접수된 것으로 본다. 같은 페이지에 나타나도, 다음 페이지에 나와도 된다.
 * 거절 안내가 보이면 기다리지 않고 isDone의 결과({ rejected, retriable, rejectedText })를 돌려준다.
 */
async function waitDone(tabId, recipe) {
  for (let i = 0; i < 60; i += 1) {
    await sleep(1000);
    // 제출 뒤 페이지가 바뀌었을 수 있어 실행기를 다시 넣는다.
    const result = await run(tabId, "isDone", recipe);
    if (result?.done || result?.rejected) return result;
  }
  throw new Error("접수 안내가 보이지 않았어요. 이벤트 페이지에서 접수됐는지 직접 확인해 주세요.");
}

globalThis.Platform = {
  async load(eventId) {
    const [response, { profile, companions = [], submitted = [] }] = await Promise.all([
      fetch(`${SITE_URL}/events.json`, { cache: "no-store" }),
      chrome.storage.local.get(["profile", "companions", "submitted"]),
    ]);
    if (!response.ok) throw new Error("이벤트 정보를 불러오지 못했어요.");
    const event = (await response.json()).find(
      (item) => item.id === eventId && item.url.startsWith("https://") && (!item.auto || formUrl(item).startsWith("https://")),
    );
    // 함께 응모할 사람별 제출 기록은 "이벤트id:사람id"로 남긴다.
    const mine = submitted.filter((key) => key === eventId || key.startsWith(`${eventId}:`));
    return { event, profile: profile && { ...profile, companions }, submitted: mine };
  },
  allow: (event) => chrome.permissions.request({ origins: [`${new URL(formUrl(event)).origin}/*`] }),
  /** 입력하고 제출한 뒤, 접수됐다고 사용자가 답하면 true를 돌려준다. */
  apply: (event, values, key) => apply(event, values, key).finally(showSelf),
  goHome() {
    location.href = SITE_URL;
  },
};
