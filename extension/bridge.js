// 당첨각 사이트에서만 실행된다. 사이트에 저장한 내 정보를 확장 프로그램으로 복사한다.
const PROFILE_KEY = "dangcheomgak.profile";

async function syncProfile() {
  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return;
  try {
    await chrome.storage.local.set({ profile: JSON.parse(raw) });
  } catch (error) {
    console.warn("[당첨각] 내 정보를 동기화하지 못했습니다.", error);
  }
}

const announce = () => window.dispatchEvent(new CustomEvent("dangcheomgak:connected"));

window.addEventListener("dangcheomgak:ping", announce);
window.addEventListener("dangcheomgak:profile-saved", syncProfile);
window.addEventListener("dangcheomgak:profile-deleted", () => chrome.storage.local.remove("profile"));

syncProfile();
announce();
