const $ = (id) => document.getElementById(id);
const openSite = (path) => chrome.tabs.create({ url: SITE_URL + path });

function render({ title, message = "", fields = [], manual = [], primary = null }) {
  $("title").textContent = title;
  $("message").textContent = message;
  $("message").hidden = !message;
  const items = (list) =>
    list.map((text) => Object.assign(document.createElement("li"), { textContent: text }));
  $("fields").replaceChildren(...items(fields));
  $("manual-list").replaceChildren(...items(manual));
  $("manual").hidden = manual.length === 0;
  $("primary").hidden = !primary;
  if (primary) {
    $("primary").textContent = primary.label;
    $("primary").onclick = primary.run;
  }
}

async function runInPage(tabId, method, profile) {
  const target = { tabId, allFrames: true };
  await chrome.scripting.executeScript({ target, files: ["autofill.js"] });
  const frames = await chrome.scripting.executeScript({
    target,
    func: (name, data) => globalThis.DangcheomgakAutofill[name](data),
    args: [method, profile],
  });
  const results = frames.map((frame) => frame.result).filter(Boolean);
  return {
    fields: [...new Set(results.flatMap((result) => result.fields))],
    manual: [...new Set(results.flatMap((result) => result.manual))],
  };
}

async function fill(tabId, profile) {
  const { fields, manual } = await runInPage(tabId, "fill", profile);
  render({
    title: `${fields.length}개 항목을 채웠어요`,
    message: "빨간 테두리 칸이 맞는지 확인한 뒤 직접 제출해 주세요.",
    fields,
    manual,
  });
}

async function start() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab?.url ? new URL(tab.url) : null;
  if (!url || !/^https?:$/.test(url.protocol)) {
    render({ title: "이 페이지에서는 쓸 수 없어요", message: "이벤트 응모 페이지에서 다시 열어 주세요." });
    return;
  }
  $("host").textContent = url.hostname;

  const { profile } = await chrome.storage.local.get("profile");
  if (!profile) {
    render({
      title: "내 정보를 먼저 저장해 주세요",
      message: "한 번만 저장하면 응모할 때마다 채워 드려요.",
      primary: { label: "내 정보 입력하러 가기", run: () => openSite("/profile") },
    });
    return;
  }

  const { fields, manual } = await runInPage(tab.id, "scan", profile);
  if (fields.length === 0) {
    render({ title: "채울 수 있는 칸이 없어요", message: "응모 폼이 보이는 화면에서 다시 열어 주세요.", manual });
    return;
  }
  const insecure = url.protocol === "http:" && !["localhost", "127.0.0.1"].includes(url.hostname);
  render({
    title: "이 항목을 채울 수 있어요",
    message: insecure ? "주의: 암호화되지 않은(http) 페이지라 입력한 정보가 노출될 수 있어요." : "",
    fields,
    manual,
    primary: { label: `${fields.length}개 항목 채우기`, run: () => fill(tab.id, profile).catch(showError) },
  });
}

function showError(error) {
  console.error("[당첨각]", error);
  render({ title: "페이지를 읽지 못했어요", message: "페이지를 새로고침한 뒤 다시 열어 주세요." });
}

start().catch(showError);
