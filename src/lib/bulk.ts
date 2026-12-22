import type { AutoApply } from "./types";

/**
 * 표시(personal)가 없던 이벤트를 위해 질문 제목으로도 그 사람에 대한 질문인지 본다.
 * 무작위로 고르면 안 되는 질문을 놓치지 않도록 넉넉하게 잡는다.
 */
const PERSONAL_WORDS = /성별|연령|나이|출생|생년|거주|사는 지역|직업|학년|구독/;

type Question = AutoApply["questions"][number];

/** 그 사람에 대한 사실(성별, 연령대 등)을 묻는 질문인지 */
export const isPersonal = (question: Pick<Question, "label" | "personal">) =>
  question.personal === true || PERSONAL_WORDS.test(question.label);

/**
 * 한 번에 응모(묶음)에 넣을 수 있는 이벤트인지. 사람이 따로 적거나 고를 것이 없어야 한다.
 * - 채우고 멈추기(stopBeforeSubmit)는 사용자가 직접 제출하므로 뺀다.
 * - 필수 질문은 보기가 있고 그 사람에 대한 질문이 아니어야 한다. 그런 보기는 무작위로 고른다.
 * - 선택 질문은 비워 둔다.
 * 앱의 확인 화면(extension/apply.js의 canBulk)도 같은 기준으로 다시 확인한다. 바꾸면 둘 다 바꾼다.
 */
export function canApplyInBulk(auto: AutoApply | undefined): boolean {
  if (!auto || auto.recipe.stopBeforeSubmit) return false;
  return auto.questions.every(
    (question) => question.optional === true || ((question.options?.length ?? 0) > 0 && !isPersonal(question)),
  );
}
