import type { AutoApply, AutoSummary } from "./types";

/**
 * 표시(personal)가 없던 이벤트를 위해 질문 제목으로도 그 사람에 대한 질문인지 본다.
 * 무작위로 고르면 안 되는 질문을 놓치지 않도록 넉넉하게 잡는다.
 */
// src/lib/event-check.ts와 extension/apply.js에도 같은 목록이 있다. 바꾸면 모두 바꾼다.
const PERSONAL_WORDS = /성별|연령|나이|출생|생년|거주|사는 지역|직업|학년|구독/;

type Question = AutoApply["questions"][number];

/** 그 사람에 대한 사실(성별, 연령대 등)을 묻는 질문인지 */
export const isPersonal = (question: Pick<Question, "label" | "personal">) =>
  question.personal === true || PERSONAL_WORDS.test(question.label);

/**
 * 한 번에 응모할 때 사람이 직접 답해야 하는 필수 질문인지: 보기가 없는 주관식이나 성별·연령대처럼 그 사람에 대한 질문.
 * 내 정보로 채우는 칸(prefill)과 답변 모음이 있는 칸(pool)은 앱이 채우므로 뺀다(앱은 정보가 비거나 모음을 다 쓰면 그 칸도 묻는다).
 * extension/apply.js의 needsInput과 같은 기준이다. 바꾸면 둘 다 바꾼다.
 */
export const needsInput = (question: Question) =>
  question.optional !== true &&
  (isPersonal(question) || (question.options?.length ?? 0) === 0) &&
  !question.prefill &&
  !hasPool(question);

/** 답변 모음이 있는 칸인지. 서버 설명서에는 pool, 공개 목록에는 pooled로 온다. 모음을 다 쓰면 앱이 직접 적게 한다. */
export const hasPool = (question: Pick<Question, "pool" | "pooled">) => (question.pool?.length ?? 0) > 0 || question.pooled === true;

/**
 * 한 번에 응모(묶음)에 넣을 수 있는 이벤트인지. 채우고 멈추기(stopBeforeSubmit)는 사용자가 직접 제출하므로 뺀다.
 * - withInputs(앱 BULK_INPUT_VERSION부터): 직접 답할 질문(needsInput)이 있어도 넣는다. 확인 화면이 이벤트마다 그 칸을 받는다.
 * - 그 전 앱: 필수 질문은 보기가 있고 그 사람에 대한 질문이 아니어야 한다(예전 확인 화면의 canBulk와 같은 기준).
 */
export function canApplyInBulk(auto: AutoSummary | undefined, withInputs = false): boolean {
  if (!auto || auto.fillOnly) return false;
  return withInputs || auto.bulkWithoutInputs;
}

/** 예전 앱의 기준: 필수 질문은 보기가 있고 그 사람에 대한 질문이 아니어야 한다. 목록 요약(AutoSummary)을 만들 때 쓴다. */
export const canBulkWithoutInputs = (auto: AutoApply) =>
  auto.questions.every(
    (question) => question.optional === true || ((question.options?.length ?? 0) > 0 && !isPersonal(question)),
  );

/** 한 번에 응모할 때 직접 답할 칸이 있는 이벤트인지 */
export const hasBulkInputs = (auto: AutoSummary | undefined) => auto?.bulkInputs === true;
