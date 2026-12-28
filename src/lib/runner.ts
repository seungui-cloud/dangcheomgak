// 실행기 버전과 설명서가 요구하는 버전. 서버(목록 요약)와 화면이 함께 쓰므로 브라우저 기능을 쓰지 않는다.
import type { AutoApply } from "./types";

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
