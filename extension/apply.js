const $ = (id) => document.getElementById(id);
const eventId = location.hash.slice(1);

const LABELS = { name: "이름", phone: "휴대폰 번호", email: "이메일" };

function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function say(text) {
  $("message").textContent = text;
  $("message").hidden = !text;
}

function today() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

/** 설명서의 값 이름에 실제 값을 연결한다. */
function collectValues(profile, answers) {
  const { phone } = profile;
  return {
    ...Object.fromEntries(Object.entries(profile).map(([key, value]) => [`profile.${key}`, value])),
    "phone.1": phone.slice(0, 3),
    "phone.2": phone.slice(3, -4),
    "phone.3": phone.slice(-4),
    ...Object.fromEntries(Object.entries(answers).map(([key, value]) => [`answer.${key}`, value])),
  };
}

function render({ title, host, fields, auto }, profile) {
  $("host").textContent = host;
  $("title").textContent = title;
  $("profile").replaceChildren(
    ...fields.flatMap((field) => [
      element("dt", { textContent: LABELS[field] ?? field }),
      element("dd", { textContent: profile[field] }),
    ]),
  );
  $("questions").replaceChildren(
    ...auto.questions.map(({ id, label, hint, multiline, maxLength }) => {
      const input = element(multiline ? "textarea" : "input", { name: id, required: true, maxLength });
      if (multiline) input.rows = 4;
      else input.type = "text";
      return element("label", { className: "question" }, label, element("small", { textContent: hint }), input);
    }),
  );
  $("consents").replaceChildren(
    ...auto.consents.map(({ label, detail }) =>
      element(
        "label",
        { className: "consent" },
        element("input", { type: "checkbox", required: true }),
        element("span", {}, label, element("small", { textContent: detail })),
      ),
    ),
  );
  $("form").hidden = false;
}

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
  const [{ result: problem }] = await chrome.scripting.executeScript({
    target,
    func: (recipe, data) => globalThis.DangcheomgakRecipe.fill(recipe, data),
    args: [event.auto.recipe, values],
  });
  if (problem) throw new Error(`${problem} 제출하지 않았어요.`);

  // 제출을 시도한 순간부터는 중복 응모를 막기 위해 기록해 둔다.
  const { submitted = [] } = await chrome.storage.local.get("submitted");
  await chrome.storage.local.set({ submitted: [...new Set([...submitted, event.id])] });
  const finished = whenLoaded(
    tab.id,
    origin,
    120_000,
    "제출 결과를 확인하지 못했어요. 이벤트 페이지에서 접수됐는지 직접 확인해 주세요.",
  );
  await chrome.scripting.executeScript({
    target,
    func: (recipe) => globalThis.DangcheomgakRecipe.submit(recipe),
    args: [event.auto.recipe],
  });
  await finished;
  return askResult(tab.id);
}

async function start() {
  const [response, { profile, submitted = [] }] = await Promise.all([
    fetch(`${SITE_URL}/events.json`, { cache: "no-store" }),
    chrome.storage.local.get(["profile", "submitted"]),
  ]);
  if (!response.ok) throw new Error("이벤트 정보를 불러오지 못했어요.");
  const event = (await response.json()).find(({ id, auto }) => id === eventId && auto);
  if (!event || !event.url.startsWith("https://")) throw new Error("자동 응모를 지원하지 않는 이벤트예요.");
  if (event.deadline < today()) throw new Error("마감된 이벤트예요.");

  const missing = event.fields.filter((field) => !profile?.[field]);
  if (missing.length > 0) {
    throw new Error(`내 정보에 ${missing.map((field) => LABELS[field] ?? field).join(", ")}이(가) 필요해요.`);
  }
  render(event, profile);
  if (submitted.includes(event.id)) {
    say("이미 한 번 제출한 이벤트예요. 1인 1회라면 다시 응모하지 마세요.");
  }

  $("form").onsubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    const answers = Object.fromEntries([...new FormData($("form"))].map(([key, value]) => [key, value.trim()]));
    if (Object.values(answers).some((answer) => !answer)) return say("빈칸을 채워 주세요.");
    // 권한 요청은 클릭 직후에만 할 수 있어 가장 먼저 한다.
    const allowed = await chrome.permissions.request({ origins: [`${new URL(event.url).origin}/*`] });
    if (!allowed) return say("이벤트 페이지 접근을 허용해야 응모할 수 있어요.");

    $("primary").disabled = true;
    say("응모하고 있어요. 열린 이벤트 페이지를 확인해 주세요.");
    try {
      const accepted = await apply(event, collectValues(profile, answers));
      if (accepted) {
        const { applied = [] } = await chrome.storage.local.get("applied");
        await chrome.storage.local.set({ applied: [...new Set([...applied, event.id])] });
        $("form").hidden = true;
        say("응모함에 기록했어요.");
      } else {
        say("접수되지 않았다면 이벤트 페이지에서 직접 확인해 주세요. 응모함에는 기록하지 않았어요.");
      }
    } catch (error) {
      console.error("[당첨각]", error);
      say(error.message);
    }
    $("primary").disabled = false;
    await showSelf();
  };
}

$("back").onclick = () => {
  location.href = SITE_URL;
};
start().catch((error) => {
  console.error("[당첨각]", error);
  $("title").textContent = "자동 응모를 할 수 없어요";
  say(error.message);
});
