// 당첨각 사이트에서만 실행된다. 사이트에 저장한 내 정보를 확장 프로그램으로 복사한다.
const PROFILE_KEY = "dangcheomgak.profile";
const COMPANIONS_KEY = "dangcheomgak.companions";

async function syncProfile() {
  const raw = localStorage.getItem(PROFILE_KEY);
  const companions = localStorage.getItem(COMPANIONS_KEY);
  try {
    if (raw) await chrome.storage.local.set({ profile: JSON.parse(raw) });
    // 함께 응모할 사람은 지운 것도 반영해야 해서 빈 목록도 저장한다.
    await chrome.storage.local.set({ companions: companions ? JSON.parse(companions) : [] });
  } catch (error) {
    console.warn("[당첨각] 내 정보를 동기화하지 못했습니다.", error);
  }
}

/** 자동 응모로 접수된 이벤트를 사이트에 알린다. 사이트가 받았다고 답한 것만 지운다. */
async function reportApplied() {
  const { applied = [] } = await chrome.storage.local.get("applied");
  if (applied.length === 0) return;
  const left = applied.filter((id) =>
    window.dispatchEvent(new CustomEvent("dangcheomgak:applied", { detail: id, cancelable: true })),
  );
  await chrome.storage.local.set({ applied: left });
}

function announce() {
  const { version } = chrome.runtime.getManifest();
  window.dispatchEvent(new CustomEvent("dangcheomgak:connected", { detail: version }));
  reportApplied();
}

// 확인 화면을 여는 것까지만 한다. 제출은 그 화면에서 사용자가 동의해야 시작된다.
window.addEventListener("dangcheomgak:apply", ({ detail }) => {
  if (typeof detail === "string") chrome.runtime.sendMessage({ type: "open-apply", id: detail });
});
chrome.storage.onChanged.addListener((changes) => changes.applied?.newValue?.length > 0 && reportApplied());

window.addEventListener("dangcheomgak:ping", announce);
window.addEventListener("dangcheomgak:profile-saved", syncProfile);
window.addEventListener("dangcheomgak:profile-deleted", () => chrome.storage.local.remove("profile"));

syncProfile();
announce();
