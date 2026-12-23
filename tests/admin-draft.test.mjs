import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../src/data/events.ts";
import { cleanEvent, formatValue, newAuto, newEvent, parseValue } from "../src/lib/admin-draft.ts";
import { canonical, checkEvent } from "../src/lib/event-check.ts";

test("지금 이벤트는 관리 화면에서 열고 그대로 저장해도 바뀌지 않는다", () => {
  for (const event of CATALOG) assert.equal(canonical(cleanEvent(event)), canonical(event), event.id);
});

test("설명서의 값은 나눴다 합쳐도 같다", () => {
  const values = CATALOG.flatMap((event) =>
    [event.auto?.recipe, ...(event.auto?.recipe.pages ?? [])].flatMap((screen) => screen?.fields.map((field) => field.value) ?? []),
  );
  assert.ok(values.length > 50);
  for (const value of values) assert.equal(formatValue(parseValue(value)), value);
});

test("빈 칸으로 남은 선택 항목은 지운다", () => {
  const draft = {
    ...newEvent(),
    applyUrl: " ",
    target: { minAge: undefined, regions: [" ", ""] },
    tasks: [{ text: "팔로우", url: "" }, "  "],
    answers: [{ label: "", text: "", url: "" }],
    auto: {
      ...newAuto("naver"),
      questions: [
        { id: "q1", label: "성별", hint: "", maxLength: 10, options: ["남", " ", "여"], multiline: false, optional: false, prefill: "{profile.name}" },
        { id: "q2", label: "연락처", hint: "", maxLength: 50, options: [], prefill: " " },
      ],
      consents: [{ label: "동의", detail: "", optional: false }],
    },
  };
  draft.auto.recipe.url = "";
  draft.auto.recipe.confirm = "";
  draft.auto.recipe.checks = [{ selector: "#agree", text: "" }];
  draft.auto.recipe.pages = [];
  const event = cleanEvent(draft);
  assert.equal("applyUrl" in event, false);
  assert.equal("target" in event, false);
  assert.equal("answers" in event, false);
  assert.deepEqual(event.tasks, ["팔로우"]);
  assert.deepEqual(event.auto.questions[0], { id: "q1", label: "성별", hint: "", maxLength: 10, options: ["남", "여"] });
  assert.deepEqual(event.auto.questions[1], { id: "q2", label: "연락처", hint: "", maxLength: 50 });
  assert.deepEqual(event.auto.consents[0], { label: "동의", detail: "" });
  assert.deepEqual(event.auto.recipe.checks, [{ selector: "#agree" }]);
  for (const key of ["url", "confirm", "pages"]) assert.equal(key in event.auto.recipe, false, key);
});

test("새 이벤트와 네이버 폼 뼈대는 내용을 채우면 검사를 통과한다", () => {
  const event = cleanEvent({
    ...newEvent(),
    id: "test-2026-quiz",
    title: "테스트 퀴즈",
    host: "테스트",
    url: "https://form.naver.com/response/abc",
    auto: { ...newAuto("naver"), consents: [{ label: "개인정보 동의", detail: "" }] },
  });
  event.auto.recipe.fields = [
    { question: "이름", value: "profile.name" },
    { question: "마케팅", value: formatValue({ kind: "consent", key: "0", text: "동의함" }) },
  ];
  assert.deepEqual(checkEvent(event), []);
  // 구글·빈 뼈대는 확인 문구를 채워야 통과한다.
  assert.notDeepEqual(checkEvent({ ...event, auto: newAuto("google") }), []);
});
