import type { CatalogEvent, Method, Profile } from "./types";

// 이 파일은 Node가 바로 읽을 수 있게(테스트, 업로드 스크립트) 값을 가져오지 않는다.
// satisfies 덕분에 types.ts의 항목이 바뀌면 여기서 타입 오류가 난다.
const PROFILE_KEYS = {
  name: true,
  phone: true,
  otherPhones: true,
  email: true,
  birth: true,
  gender: true,
  zip: true,
  address: true,
  addressDetail: true,
  instagram: true,
  youtube: true,
} satisfies Record<keyof Profile, true>;

const METHOD_KEYS = { quiz: true, survey: true, vote: true, comment: true, signup: true } satisfies Record<Method, true>;

const EVENT_KEYS = {
  id: true,
  title: true,
  host: true,
  url: true,
  applyUrl: true,
  prize: true,
  deadline: true,
  deadlineTime: true,
  announceDate: true,
  method: true,
  fields: true,
  target: true,
  tasks: true,
  auto: true,
  answers: true,
  note: true,
  verifiedAt: true,
} satisfies Record<keyof CatalogEvent, true>;

type Value = unknown;
const isObject = (value: Value): value is Record<string, Value> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value: Value, max = 5000) => typeof value === "string" && value.length <= max;
const isFilled = (value: Value, max = 5000) => isText(value, max) && (value as string).trim() !== "";
const isDate = (value: Value) => value === "" || (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value));
const isOptionalFlag = (value: Value) => value === undefined || typeof value === "boolean";
/** 주관식 칸에 미리 넣을 글자: {} 안은 내 정보나 휴대폰 번호 앞·가운데·끝이어야 한다. */
const isPrefill = (value: Value) =>
  isFilled(value, 300) &&
  [...(value as string).matchAll(/\{([^}]*)\}/g)].every(([, key]) => /^(profile\.[A-Za-z]+|phone\.[123])$/.test(key)) &&
  /\{[^}]+\}/.test(value as string);

function isHttps(value: Value) {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * 운영 사이트에 올릴 이벤트 하나를 검사한다. 문제가 없으면 빈 배열.
 * 자동 응모 설명서는 사용자 기기에서 실행되므로 형식을 엄격하게 본다.
 */
export function checkEvent(event: Value): string[] {
  if (!isObject(event)) return ["이벤트가 객체가 아니에요."];
  const name = typeof event.id === "string" ? event.id : "(id 없음)";
  const problems: string[] = [];
  const problem = (message: string) => problems.push(`${name}: ${message}`);

  for (const key of Object.keys(event)) if (!Object.hasOwn(EVENT_KEYS, key)) problem(`모르는 항목 ${key}`);
  if (typeof event.id !== "string" || !/^[a-z0-9][a-z0-9-]{2,99}$/.test(event.id))
    problem("id는 영어 소문자, 숫자, -로 3~100자");
  if (!isFilled(event.title, 200)) problem("title이 비었거나 너무 길어요");
  if (!isFilled(event.host, 100)) problem("host가 비었거나 너무 길어요");
  if (!isHttps(event.url)) problem("url은 https 주소여야 해요");
  if (event.applyUrl !== undefined && !isHttps(event.applyUrl)) problem("applyUrl은 https 주소여야 해요");
  if (!isText(event.prize, 500)) problem("prize는 글자여야 해요");
  if (!isText(event.note)) problem("note는 글자여야 해요");
  for (const key of ["deadline", "announceDate", "verifiedAt"])
    if (!isDate(event[key])) problem(`${key}는 YYYY-MM-DD이거나 빈 글자여야 해요`);
  if (event.deadlineTime !== undefined) {
    if (typeof event.deadlineTime !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(event.deadlineTime)) problem("deadlineTime은 HH:MM(24시간)이어야 해요");
    else if (!event.deadline) problem("deadlineTime은 deadline이 있을 때만 쓸 수 있어요");
  }
  if (typeof event.method !== "string" || !Object.hasOwn(METHOD_KEYS, event.method)) problem("method가 정해진 값이 아니에요");
  if (!Array.isArray(event.fields) || !event.fields.every((field) => typeof field === "string" && Object.hasOwn(PROFILE_KEYS, field)))
    problem("fields에 모르는 정보가 있어요");
  const isTask = (task: Value) =>
    isFilled(task, 300) ||
    (isObject(task) && Object.keys(task).every((key) => key === "text" || key === "url") && isFilled(task.text, 300) && isHttps(task.url));
  if (!Array.isArray(event.tasks) || !event.tasks.every(isTask))
    problem("tasks는 글자나 { text, url(https) } 목록이어야 해요");

  if (event.target !== undefined) {
    const target = event.target;
    const ok =
      isObject(target) &&
      Object.keys(target).every((key) => key === "minAge" || key === "regions") &&
      (target.minAge === undefined || (Number.isInteger(target.minAge) && (target.minAge as number) >= 0)) &&
      (target.regions === undefined || (Array.isArray(target.regions) && target.regions.every((region) => isFilled(region, 50))));
    if (!ok) problem("target 형식이 맞지 않아요");
  }

  if (event.answers !== undefined) {
    const ok =
      Array.isArray(event.answers) &&
      event.answers.length > 0 &&
      event.answers.every(
        (answer) =>
          isObject(answer) &&
          Object.keys(answer).every((key) => ["label", "text", "url", "choice"].includes(key)) &&
          (answer.choice === undefined || answer.choice === true) &&
          isFilled(answer.label, 100) &&
          isFilled(answer.text, 1000) &&
          (answer.url === undefined || isHttps(answer.url)),
      );
    if (!ok) problem("answers는 label, text, url(https, 선택), choice(true, 선택)가 있는 목록이어야 해요");
  }

  if (event.auto !== undefined) checkAuto(event.auto, problem);
  return problems;
}

/**
 * 답변 모음: 보기가 없고, 내 정보로 채우지 않고, 사람에 대한 사실을 묻지 않는 칸에만 둔다.
 * 글은 칸 길이 안에서 서로 달라야 하고, 50개까지 둔다.
 */
/** 사람에 대한 사실을 묻는 질문 제목. src/lib/bulk.ts의 PERSONAL_WORDS와 같다(이 파일은 node 테스트가 바로 읽어 값 import를 하지 않는다). */
const PERSONAL_WORDS = /성별|연령|나이|출생|생년|거주|사는 지역|직업|학년|구독/;

function isPool(question: Record<string, Value>) {
  const pool = question.pool;
  if (!Array.isArray(pool) || pool.length === 0 || pool.length > 50) return false;
  if (question.options !== undefined || question.prefill !== undefined || question.personal === true) return false;
  if (PERSONAL_WORDS.test(String(question.label))) return false;
  const max = question.maxLength as number;
  return pool.every((text) => isFilled(text, max)) && new Set(pool.map((text) => String(text).trim())).size === pool.length;
}

function checkAuto(auto: Value, problem: (message: string) => void) {
  if (!isObject(auto)) return problem("auto가 객체가 아니에요");
  const ids = new Set<string>();
  if (!Array.isArray(auto.questions)) problem("auto.questions가 목록이 아니에요");
  else
    for (const question of auto.questions) {
      const ok =
        isObject(question) &&
        typeof question.id === "string" &&
        /^[A-Za-z0-9_-]{1,50}$/.test(question.id) &&
        isFilled(question.label, 300) &&
        isText(question.hint, 1000) &&
        Number.isInteger(question.maxLength) &&
        (question.maxLength as number) > 0 &&
        isOptionalFlag(question.multiline) &&
        isOptionalFlag(question.optional) &&
        isOptionalFlag(question.personal) &&
        (question.prefill === undefined || (question.options === undefined && isPrefill(question.prefill))) &&
        question.pooled === undefined &&
        (question.pool === undefined || isPool(question)) &&
        (question.options === undefined ||
          (Array.isArray(question.options) && question.options.length > 0 && question.options.every((option) => isFilled(option, 300))));
      if (!ok) problem(`auto.questions 형식이 맞지 않아요: ${JSON.stringify(question).slice(0, 80)}`);
      else if (ids.has(question.id as string)) problem(`auto.questions id가 겹쳐요: ${question.id}`);
      else ids.add(question.id as string);
    }
  const isConsent = (consent: Value) =>
    isObject(consent) &&
    Object.keys(consent).every((key) => ["label", "detail", "optional"].includes(key)) &&
    isFilled(consent.label, 300) &&
    isText(consent.detail) &&
    isOptionalFlag(consent.optional);
  const consents = Array.isArray(auto.consents) ? auto.consents.length : 0;
  if (!Array.isArray(auto.consents) || !auto.consents.every(isConsent)) problem("auto.consents 형식이 맞지 않아요");

  const recipe = auto.recipe;
  if (!isObject(recipe)) return problem("auto.recipe가 객체가 아니에요");
  checkScreen(recipe, "recipe", ids, consents, problem);
  if (recipe.url !== undefined && !isHttps(recipe.url)) problem("auto.recipe.url은 https 주소여야 해요");
  if (recipe.stopBeforeSubmit !== undefined && recipe.stopBeforeSubmit !== true)
    problem("auto.recipe.stopBeforeSubmit은 true만 쓸 수 있어요");
  if (recipe.stopBeforeSubmit === true ? recipe.submit !== undefined && !isButton(recipe.submit) : !isButton(recipe.submit))
    problem("auto.recipe.submit 형식이 맞지 않아요");
  if (recipe.confirm !== undefined && !isFilled(recipe.confirm, 300)) problem("auto.recipe.confirm 형식이 맞지 않아요");
  if (recipe.done !== undefined && !isMatch(recipe.done)) problem("auto.recipe.done 형식이 맞지 않아요");
  // fromValue면 text는 내가 채운 값의 이름이어야 한다(예: answer.comment).
  if (isObject(recipe.done) && recipe.done.fromValue !== undefined) {
    const text = String(recipe.done.text);
    const filled = [...(Array.isArray(recipe.pages) ? recipe.pages : []), recipe].some(
      (screen) => isObject(screen) && Array.isArray(screen.fields) && screen.fields.some((field: Value) => isObject(field) && field.value === text),
    );
    if (recipe.done.fromValue !== true || !filled) problem("auto.recipe.done.fromValue는 true만 쓰고, text는 칸에 넣는 값 이름이어야 해요");
  }
  if (recipe.pages !== undefined) {
    if (!Array.isArray(recipe.pages)) problem("auto.recipe.pages가 목록이 아니에요");
    else
      recipe.pages.forEach((page, index) => {
        if (!isObject(page)) return problem(`auto.recipe.pages[${index}]가 객체가 아니에요`);
        checkScreen(page, `pages[${index}]`, ids, consents, problem);
        if (!isButton(page.next)) problem(`auto.recipe.pages[${index}].next 형식이 맞지 않아요`);
      });
  }
}

const isSelector = (value: Value) => isFilled(value, 500);
const isMatch = (value: Value) => isObject(value) && isSelector(value.selector) && isFilled(value.text, 300);
const isButton = (value: Value) => isSelector(value) || isMatch(value);

function checkScreen(
  screen: Record<string, Value>,
  where: string,
  ids: Set<string>,
  consents: number,
  problem: (message: string) => void,
) {
  if (!isSelector(screen.form)) problem(`${where}.form이 비었어요`);
  if (!Array.isArray(screen.expect) || screen.expect.length === 0 || !screen.expect.every(isMatch))
    problem(`${where}.expect는 selector와 text가 있는 목록이어야 해요`);
  const isCheck = (check: Value) =>
    isObject(check) && isSelector(check.selector) && (check.text === undefined || isFilled(check.text, 300));
  if (!Array.isArray(screen.checks) || !screen.checks.every(isCheck))
    problem(`${where}.checks 형식이 맞지 않아요`);
  if (!Array.isArray(screen.fields)) return problem(`${where}.fields가 목록이 아니에요`);
  for (const field of screen.fields) {
    const target = isObject(field) && (field.selector === undefined) !== (field.question === undefined);
    if (
      !target ||
      !isObject(field) ||
      (field.selector !== undefined && !isSelector(field.selector)) ||
      (field.question !== undefined && !isFilled(field.question, 300)) ||
      !isOptionalFlag(field.optional)
    ) {
      problem(`${where}.fields 형식이 맞지 않아요`);
      continue;
    }
    const value = typeof field.value === "string" ? field.value : "";
    const ok =
      (value.startsWith("profile.") && Object.hasOwn(PROFILE_KEYS, value.slice(8))) ||
      /^phone\.[123]$/.test(value) ||
      (value.startsWith("answer.") && ids.has(value.slice(7))) ||
      (value.startsWith("text:") && value.length > 5 && value.length <= 1005) ||
      isConsentValue(value, consents);
    if (!ok) problem(`${where}.fields의 값을 알 수 없어요: ${value || "(없음)"}`);
  }
}

/** consent.<번호>:<글자>: 번호는 consents 안에 있어야 하고 글자는 비면 안 된다. */
function isConsentValue(value: string, consents: number) {
  const match = /^consent\.(\d+):([\s\S]+)$/.exec(value);
  return match !== null && Number(match[1]) < consents && match[2].trim() !== "" && match[2].length <= 300;
}

/** 목록 전체를 검사한다. id가 겹치는지도 본다. */
export function checkCatalog(events: Value): string[] {
  if (!Array.isArray(events)) return ["이벤트 목록이 배열이 아니에요."];
  const seen = new Set<string>();
  const problems = events.flatMap(checkEvent);
  for (const event of events) {
    const id = isObject(event) ? event.id : undefined;
    if (typeof id !== "string") continue;
    if (seen.has(id)) problems.push(`${id}: id가 겹쳐요`);
    seen.add(id);
  }
  return problems;
}

/** 키 순서와 상관없이 같은 내용이면 같은 글자가 되게 한다. DB(jsonb)는 키 순서를 바꾼다. */
export function canonical(value: Value): string {
  return JSON.stringify(value, (_key, item: Value) =>
    isObject(item) ? Object.fromEntries(Object.keys(item).sort().map((key) => [key, item[key]])) : item,
  );
}
