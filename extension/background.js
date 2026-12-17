// 한 시간마다 공개 이벤트 목록을 읽고, 처음 보는 이벤트가 있으면 알린다. 개인정보는 보내지 않는다.
importScripts("config.js");

const ALARM = "check-events";

async function checkEvents() {
  const response = await fetch(`${SITE_URL}/events.json`, { cache: "no-store" });
  if (!response.ok) throw new Error(`이벤트 목록 응답 ${response.status}`);
  const events = await response.json();
  const { knownEvents } = await chrome.storage.local.get("knownEvents");
  await chrome.storage.local.set({ knownEvents: events.map((event) => event.id) });
  if (!knownEvents) return; // 설치 직후에는 알리지 않는다.

  const fresh = events.filter((event) => !knownEvents.includes(event.id));
  if (fresh.length === 0) return;
  await chrome.notifications.create("new-events", {
    type: "basic",
    iconUrl: "icon.png",
    title: `새 이벤트 ${fresh.length}건이 올라왔어요`,
    message: fresh.slice(0, 3).map((event) => event.title).join("\n"),
  });
}

const check = () => checkEvents().catch((error) => console.warn("[당첨각] 새 이벤트 확인 실패", error));

async function ensureAlarm() {
  if (!(await chrome.alarms.get(ALARM))) await chrome.alarms.create(ALARM, { periodInMinutes: 60 });
}

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type !== "open-apply" || sender.origin !== SITE_URL) return;
  chrome.tabs.create({ url: `apply.html#${encodeURIComponent(message.id)}`, index: sender.tab.index + 1 });
});

ensureAlarm();
chrome.runtime.onInstalled.addListener(check);
chrome.runtime.onStartup.addListener(check);
chrome.alarms.onAlarm.addListener((alarm) => alarm.name === ALARM && check());
chrome.notifications.onClicked.addListener((id) => {
  chrome.tabs.create({ url: SITE_URL });
  chrome.notifications.clear(id);
});
