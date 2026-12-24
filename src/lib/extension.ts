import type { AutoApply } from "./types";
import { useSyncExternalStore } from "react";

/** 연결된 확장 프로그램의 버전. 연결되지 않았으면 빈 문자열 */
let version = "";

/**
 * 앱은 User-Agent 끝에 "DangcheomgakApp/x.y.z"로 실제 버전을 붙인다. 앱의 연결 신호는 0.8.6까지 버전을 "0.8.1"로
 * 고정해 보냈으므로, 앱 안에서는 이 값을 먼저 쓴다.
 */
const appVersion = () => /DangcheomgakApp\/(\d+\.\d+\.\d+)/.exec(navigator.userAgent)?.[1];

function subscribe(listener: () => void) {
  const onConnected = (event: Event) => {
    // 0.1.0은 버전을 알려 주지 않았다.
    version = appVersion() ?? (event as CustomEvent<string | null>).detail ?? "0.1.0";
    listener();
  };
  window.addEventListener("dangcheomgak:connected", onConnected);
  window.dispatchEvent(new CustomEvent("dangcheomgak:ping"));
  return () => window.removeEventListener("dangcheomgak:connected", onConnected);
}

export const useVersion = () => useSyncExternalStore(subscribe, () => version, () => "");

/**
 * 앱이 자동 응모로 제출까지 했지만 접수 안내를 확인하지 못한 응모. "이벤트id"(나) 또는 "이벤트id:사람id".
 * 0.9.0 앱부터 사이트와 연결될 때마다 알려 준다(dangcheomgak:submitted). 응모 완료로 옮긴 것도 들어 있으니 기록과 함께 본다.
 */
let submitted: string[] = [];
const NONE: string[] = [];

function subscribeSubmitted(listener: () => void) {
  const onSubmitted = (event: Event) => {
    const detail = (event as CustomEvent<unknown>).detail;
    if (!Array.isArray(detail)) return;
    submitted = detail.map(String);
    listener();
  };
  window.addEventListener("dangcheomgak:submitted", onSubmitted);
  window.dispatchEvent(new CustomEvent("dangcheomgak:ping"));
  return () => window.removeEventListener("dangcheomgak:submitted", onSubmitted);
}

export const useSubmitted = () => useSyncExternalStore(subscribeSubmitted, () => submitted, () => NONE);

/**
 * 선택 동의(consent. 값)와 한 번에 응모(묶음)가 들어간 앱·확장 버전.
 * 배포할 때 이 버전 이상으로 올려야 두 기능이 켜진다. 다른 번호로 배포하면 여기도 바꾼다.
 */
export const CONSENT_AND_BULK_VERSION = [0, 8, 0];

/** 실행기가 목록에서 고르는 칸(네이버 폼 드롭다운)을 채우는 것은 이 버전부터다. */
export const DROPDOWN_VERSION = [0, 8, 6];
/** 표 문항(구글 폼 객관식 그리드, 네이버 폼 표형)을 모든 행에서 고르고, 네이버 폼 별점을 고르는 실행기 */
export const GRID_VERSION = [0, 8, 6];

/** 자동 응모는 0.2.0부터 된다. */
/** 이 설명서를 처리할 수 있는 실행기의 최소 버전 */
export function requiredRunner(auto: AutoApply | undefined): number[] {
  const recipe = auto?.recipe;
  const consents = auto?.consents;
  // 채우고 멈추기, 질문 제목으로 찾는 칸, 글자로 찾는 체크는 0.7.0부터다.
  const screens = recipe ? [...(recipe.pages ?? []), recipe] : [];
  // 목록에서 고르는 칸(드롭다운)은 DROPDOWN_VERSION부터다. 그 전 실행기는 칸을 못 찾아 멈춘다.
  if (screens.some((screen) => screen.fields.some((field) => field.dropdown))) return DROPDOWN_VERSION;
  // 표 문항과 별점은 GRID_VERSION부터다. 그 전 실행기는 표의 첫 행만 고르고 별점은 고르지 못한다.
  if (screens.some((screen) => screen.fields.some((field) => field.grid || field.star))) return GRID_VERSION;
  // 선택 동의와 동의에 따라 넣는 값(consent.)은 CONSENT_AND_BULK_VERSION부터다. 그 전 버전은 선택 동의까지 모두 체크하게 하고 이 값을 모른다.
  const usesConsents = screens.some((screen) => screen.fields.some(({ value }) => value.startsWith("consent.")));
  if (usesConsents || consents?.some((consent) => consent.optional)) return CONSENT_AND_BULK_VERSION;
  const usesTitles = screens.some(
    (screen) => screen.fields.some((field) => "question" in field) || screen.checks.some((check) => check.text !== undefined),
  );
  if (recipe?.stopBeforeSubmit || usesTitles) return [0, 7, 0];
  if (recipe?.pages || recipe?.url || recipe?.fields.some((field) => field.optional)) return [0, 5, 0];
  if (typeof recipe?.submit === "object") return [0, 5, 0];
  if (recipe?.fields.some(({ value }) => value.startsWith("text:"))) return [0, 4, 0];
  if (recipe?.confirm || recipe?.done) return [0, 3, 0];
  return [0, 2, 0];
}

const atLeast = (version: string, min: number[]) => {
  const parts = version.split(".").map(Number);
  for (let i = 0; i < min.length; i += 1) {
    if ((parts[i] ?? 0) !== min[i]) return (parts[i] ?? 0) > min[i];
  }
  return true;
};

/**
 * 자동 응모 버튼 상태.
 * ready: 바로 열 수 있음, install: 확장 프로그램 설치 필요, update: 이 이벤트를 하려면 새 버전이 필요
 */
export const useAutoApplyState = (required: number[]): "ready" | "install" | "update" => {
  const isApp = useIsApp();
  const version = useVersion();
  // 앱은 열리자마자 연결을 알리므로, 그 사이에는 바로 쓸 수 있는 것으로 보여 준다.
  if (version === "") return isApp ? "ready" : "install";
  return atLeast(version, required) ? "ready" : "update";
};

/**
 * 이보다 낮은 앱은 화면 전체를 덮고 업데이트하게 한다(AppUpdateGate).
 * public/app/version.json의 minVersionCode를 올리면 이것도 같은 버전으로 올린다.
 */
export const MIN_APP_VERSION = [0, 8, 0];

export const versionBelow = (version: string, min: number[]) => !atLeast(version, min);

/** 앱이 버전을 바로 확인하고 업데이트를 안내하는 것은 0.6.1부터다. */
export const canAskAppUpdate = (version: string) => atLeast(version, [0, 6, 1]);

export const askAppUpdate = () => window.dispatchEvent(new CustomEvent("dangcheomgak:update"));

/** 확인 화면에서 사이트가 고른 사람을 미리 골라 두는 것은 0.7.0부터다. 그 전 버전에는 이벤트 id만 보낸다. */
export const openAutoApply = (id: string, personId: string, version: string) => {
  const withPerson = personId !== "me" && atLeast(version, [0, 7, 0]);
  window.dispatchEvent(new CustomEvent("dangcheomgak:apply", { detail: withPerson ? `${id}:${personId}` : id }));
};

/** 앱이 자동 응모할 수 있는 이벤트를 한 번에 응모하는 것은 CONSENT_AND_BULK_VERSION부터다. 확장 프로그램은 하지 않는다. */
export const canBulkApply = (version: string, isApp: boolean) => isApp && atLeast(version, CONSENT_AND_BULK_VERSION);

/** 한 번에 응모 확인 화면이 직접 답할 칸(주관식, 성별·연령대 등)을 이벤트마다 받는 것은 이 버전부터다. */
export const BULK_INPUT_VERSION = [0, 8, 5];

export const canBulkWithInputs = (version: string) => atLeast(version, BULK_INPUT_VERSION);

/** 이 버전의 실행기가 이 설명서를 처리할 수 있는지 */
export const runnerSupports = (version: string, auto: AutoApply | undefined) => atLeast(version, requiredRunner(auto));

/** 앱에 한 번에 응모할 이벤트들을 넘긴다. 앱이 확인 화면에서 목록과 동의를 보여 주고, 동의하면 차례로 응모한다. */
export const openBulkApply = (ids: string[], personId: string) =>
  window.dispatchEvent(new CustomEvent("dangcheomgak:bulk-apply", { detail: { ids, person: personId } }));

const subscribeNothing = () => () => {};

/** 당첨각 앱 안에서 열렸는지 여부. 앱은 User-Agent에 이름을 덧붙인다. */
export const useIsApp = () =>
  useSyncExternalStore(subscribeNothing, () => navigator.userAgent.includes("DangcheomgakApp"), () => false);
