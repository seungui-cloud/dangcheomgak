import type { AutoApply, CatalogEvent, RecipeButton, RecipeScreen, RecipeValue } from "./types";

// 관리 화면(/admin)이 이벤트를 고칠 때 쓰는 도구. Node 테스트가 바로 읽을 수 있게 값을 가져오지 않는다.

/** 어디서 온 이벤트인지: code는 src/data/events.ts, db는 스크립트로 올린 것, admin은 관리 화면에서 고친 것 */
export type EventSource = "code" | "db" | "admin";
export type AdminEventList = {
  events: CatalogEvent[];
  meta: Record<string, { source: EventSource; updatedAt?: string }>;
};

/** 오늘 날짜 YYYY-MM-DD(이 기기 시간대) */
export function today(now = new Date()) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function newEvent(): CatalogEvent {
  return {
    id: "",
    title: "",
    host: "",
    url: "",
    prize: "",
    deadline: "",
    announceDate: "",
    method: "survey",
    fields: ["name", "phone"],
    tasks: [],
    note: "",
    verifiedAt: today(),
  };
}

export type FormKind = "naver" | "google" | "other";

/** 응모 폼 종류마다 자주 쓰는 설명서 뼈대. 질문과 칸은 비워 둔다. */
export function newAuto(kind: FormKind): AutoApply {
  const screen = {
    naver: {
      form: "form.nsv_survey_reply",
      expect: [{ selector: "#nsv_page_control_submit", text: "제출" }],
      submit: "#nsv_page_control_submit",
      done: { selector: "body", text: "답변이 제출되었습니다" },
    },
    google: {
      form: "#mG61Hd",
      expect: [{ selector: "[role=listitem]", text: "" }],
      submit: { selector: "[role=button]", text: "제출" },
      done: { selector: "body", text: "응답이 기록되었습니다" },
    },
    other: {
      form: "form",
      expect: [{ selector: "form", text: "" }],
      submit: "button[type=submit]",
      done: { selector: "body", text: "" },
    },
  }[kind];
  return {
    questions: [],
    consents: [],
    recipe: { form: screen.form, expect: screen.expect, fields: [], checks: [], submit: screen.submit, done: screen.done },
  };
}

/** 설명서 값(RecipeValue)을 화면에서 고치기 쉽게 나눈 것 */
export type ValueParts = { kind: "profile" | "phone" | "answer" | "text" | "consent"; key: string; text: string };

export function parseValue(value: string): ValueParts {
  if (value.startsWith("profile.")) return { kind: "profile", key: value.slice(8), text: "" };
  if (value.startsWith("phone.")) return { kind: "phone", key: value.slice(6), text: "" };
  if (value.startsWith("answer.")) return { kind: "answer", key: value.slice(7), text: "" };
  const consent = /^consent\.(\d+):([\s\S]*)$/.exec(value);
  if (consent) return { kind: "consent", key: consent[1], text: consent[2] };
  return { kind: "text", key: "", text: value.startsWith("text:") ? value.slice(5) : value };
}

export function formatValue({ kind, key, text }: ValueParts): RecipeValue {
  if (kind === "text") return `text:${text}`;
  if (kind === "consent") return `consent.${Number(key) || 0}:${text}`;
  if (kind === "phone") return `phone.${(["1", "2", "3"].includes(key) ? Number(key) : 1) as 1 | 2 | 3}`;
  return `${kind}.${key}`;
}

/** 빈 칸으로 남은 선택 항목을 지운다. 코드(events.ts)와 같은 모양이어야 바뀐 것 없을 때 '그대로'로 나온다. */
export function cleanEvent(draft: CatalogEvent): CatalogEvent {
  const event: CatalogEvent = structuredClone(draft);
  if (!event.applyUrl?.trim()) delete event.applyUrl;
  if (!event.deadlineTime?.trim() || !event.deadline) delete event.deadlineTime;
  if (event.target) {
    const target: NonNullable<CatalogEvent["target"]> = {};
    if (typeof event.target.minAge === "number" && Number.isFinite(event.target.minAge)) target.minAge = event.target.minAge;
    const regions = (event.target.regions ?? []).map((region) => region.trim()).filter(Boolean);
    if (regions.length > 0) target.regions = regions;
    if (Object.keys(target).length > 0) event.target = target;
    else delete event.target;
  }
  event.tasks = event.tasks
    .map((task) => (typeof task === "string" || task.url.trim() ? task : task.text))
    .filter((task) => (typeof task === "string" ? task : task.text).trim() !== "");
  if (event.answers) {
    const answers = event.answers
      .filter((answer) => answer.label.trim() || answer.text.trim())
      .map((answer) => ({
        label: answer.label,
        text: answer.text,
        ...(answer.url?.trim() ? { url: answer.url } : {}),
        ...(answer.choice ? { choice: true as const } : {}),
      }));
    if (answers.length > 0) event.answers = answers;
    else delete event.answers;
  }
  if (event.auto) event.auto = cleanAuto(event.auto);
  return event;
}

function dropFalse<T extends object>(item: T, keys: (keyof T)[]) {
  for (const key of keys) if (!item[key]) delete item[key];
  return item;
}

function cleanScreen<T extends RecipeScreen>(screen: T): T {
  screen.fields = screen.fields.map((field) => dropFalse(field, ["optional"]));
  screen.checks = screen.checks.map((check) => (check.text?.trim() ? check : { selector: check.selector }));
  return screen;
}

const cleanButton = (button: RecipeButton): RecipeButton =>
  typeof button === "string" || button.text.trim() ? button : button.selector;

function cleanAuto(auto: AutoApply): AutoApply {
  auto.questions = auto.questions.map((question) => {
    const options = (question.options ?? []).map((option) => option.trim()).filter(Boolean);
    const cleaned = dropFalse({ ...question }, ["multiline", "optional", "personal"]);
    if (options.length > 0) cleaned.options = options;
    else delete cleaned.options;
    // 미리 넣을 글자는 보기가 없는 주관식에만 쓴다.
    if (options.length > 0 || !cleaned.prefill?.trim()) delete cleaned.prefill;
    // 답변 모음도 보기가 없고, 미리 넣을 글자가 없고, 개인 정보 질문이 아닌 칸에만 둔다. 빈 줄과 겹친 글은 뺀다.
    const pool = [...new Set((question.pool ?? []).map((text) => text.trim()).filter(Boolean))];
    if (pool.length > 0 && options.length === 0 && !cleaned.prefill && !cleaned.personal) cleaned.pool = pool;
    else delete cleaned.pool;
    delete cleaned.pooled;
    return cleaned;
  });
  auto.consents = auto.consents.map((consent) => dropFalse({ ...consent }, ["optional"]));
  const recipe = cleanScreen(auto.recipe);
  if (!recipe.url?.trim()) delete recipe.url;
  if (!recipe.confirm?.trim()) delete recipe.confirm;
  if (!recipe.stopBeforeSubmit) delete recipe.stopBeforeSubmit;
  // 접수 확인 문구가 비었으면 확인하지 않는다(응모 뒤 사용자에게 묻는다).
  if (recipe.done && !recipe.done.text.trim()) delete recipe.done;
  if (recipe.submit !== undefined) {
    const submit = cleanButton(recipe.submit);
    if (recipe.stopBeforeSubmit && (typeof submit === "string" ? submit : submit.selector).trim() === "") delete recipe.submit;
    else recipe.submit = submit;
  }
  if (recipe.pages) {
    recipe.pages = recipe.pages.map((page) => ({ ...cleanScreen(page), next: cleanButton(page.next) }));
    if (recipe.pages.length === 0) delete recipe.pages;
  }
  return auto;
}

/** 여러 기관이 같이 쓰는 주소: 사이트 이름이 기관을 알려 주지 않는다. */
const SHARED_HOSTS = /(^|\.)(naver\.com|google\.com|forms\.gle|instagram\.com|youtube\.com|youtu\.be|kakao\.com|daum\.net|tistory\.com|facebook\.com|modoo\.at)$/;

/**
 * 새 이벤트의 id를 만든다: 사이트 이름-마감 연월-참여 방법(예: 1894-2026-12-quiz).
 * 사이트 이름은 공고 주소에서 www.를 뺀 첫 이름이고, 네이버 폼처럼 여럿이 쓰는 주소면 event로 쓴다.
 * 이미 있는 id면 -2, -3…을 붙인다. 응모 기록이 id를 쓰므로 저장한 뒤에는 바꾸지 않는다.
 */
export function suggestId(event: Pick<CatalogEvent, "url" | "deadline" | "method">, taken: Set<string>, now = new Date()) {
  let site = "event";
  try {
    const host = new URL(event.url).hostname.toLowerCase().replace(/^(www|m)\./, "");
    const first = host.split(".")[0].replace(/[^a-z0-9-]/g, "").replace(/^-+|-+$/g, "");
    if (!SHARED_HOSTS.test(host) && first && !first.startsWith("xn--")) site = first.slice(0, 40);
  } catch {}
  const month = (/^\d{4}-\d{2}/.exec(event.deadline)?.[0] ?? today(now).slice(0, 7));
  const base = `${site}-${month}-${event.method}`;
  if (!taken.has(base)) return base;
  for (let n = 2; ; n += 1) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}
