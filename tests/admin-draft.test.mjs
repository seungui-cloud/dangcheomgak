import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../src/data/events.ts";
import { cleanEvent, formatValue, newAuto, newEvent, parseValue, suggestId } from "../src/lib/admin-draft.ts";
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

test("새 이벤트 id는 사이트 이름-마감 연월-참여 방법으로 정하고, 겹치면 번호를 붙인다", () => {
  const quiz = { url: "https://www.1894.or.kr/main/?menu=346&no=23", deadline: "2026-12-25", method: "quiz" };
  assert.equal(suggestId(quiz, new Set()), "1894-2026-12-quiz");
  assert.equal(suggestId(quiz, new Set(["1894-2026-12-quiz", "1894-2026-12-quiz-2"])), "1894-2026-12-quiz-3");
  // 여러 기관이 같이 쓰는 주소와 한글 주소는 event로
  assert.equal(suggestId({ ...quiz, url: "https://form.naver.com/response/abc" }, new Set()), "event-2026-12-quiz");
  assert.equal(suggestId({ ...quiz, url: "https://docs.google.com/forms/d/e/x/viewform" }, new Set()), "event-2026-12-quiz");
  assert.equal(suggestId({ ...quiz, url: "https://m.seoul.go.kr/event" }, new Set()), "seoul-2026-12-quiz");
  assert.equal(suggestId({ ...quiz, url: "https://xn--3e0b707e.kr/" }, new Set()), "event-2026-12-quiz");
  // 마감일이 없으면 오늘 연월
  assert.equal(suggestId({ ...quiz, deadline: "" }, new Set(), new Date(2027, 0, 5)), "1894-2027-01-quiz");
  // 만든 id는 형식 검사를 통과한다
  assert.match(suggestId({ ...quiz, url: "https://a.kr" }, new Set()), /^[a-z0-9][a-z0-9-]{2,99}$/);
});
