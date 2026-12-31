// 이벤트 목록이 운영 사이트에 올릴 수 있는 형식인지 검사한다(업로드 API도 같은 검사를 한다).
import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOG } from "../src/data/events.ts";
import { canonical, checkCatalog, checkEvent } from "../src/lib/event-check.ts";

test("events.ts의 모든 이벤트가 형식에 맞는다", () => {
  assert.deepEqual(checkCatalog(CATALOG), []);
});

test("위험하거나 틀린 값은 막는다", () => {
  const base = structuredClone(CATALOG.find((event) => event.auto));
  const broken = (change) => {
    const event = structuredClone(base);
    change(event);
    return checkEvent(event);
  };
  assert.notDeepEqual(broken((event) => (event.url = "javascript:alert(1)")), []);
  assert.notDeepEqual(broken((event) => (event.auto.recipe.url = "http://example.com")), []);
  assert.notDeepEqual(broken((event) => (event.applyUrl = "data:text/html,hi")), []);
  assert.deepEqual(broken((event) => (event.applyUrl = "https://forms.gle/example")), []);
  assert.deepEqual(broken((event) => event.tasks.push({ text: "인스타 팔로우", url: "https://www.instagram.com/example/" })), []);
  assert.notDeepEqual(broken((event) => event.tasks.push({ text: "팔로우", url: "javascript:alert(1)" })), []);
  assert.notDeepEqual(broken((event) => event.tasks.push({ text: "", url: "https://example.com" })), []);
  assert.notDeepEqual(broken((event) => (event.auto.recipe.fields[0].value = "answer.없는질문")), []);
  assert.notDeepEqual(broken((event) => (event.auto.recipe.fields[0].value = "profile.password")), []);
  assert.notDeepEqual(broken((event) => (event.deadline = "12월 20일")), []);
  // 선택 동의와 동의에 따라 넣는 값
  assert.deepEqual(broken((event) => (event.auto.consents[0].optional = true)), []);
  assert.notDeepEqual(broken((event) => (event.auto.consents[0].optional = "yes")), []);
  assert.notDeepEqual(broken((event) => (event.auto.consents[0].extra = 1)), []);
  assert.deepEqual(broken((event) => (event.auto.recipe.fields[0].value = "consent.0:동의함")), []);
  assert.notDeepEqual(broken((event) => (event.auto.recipe.fields[0].value = "consent.9:동의함")), []);
  assert.notDeepEqual(broken((event) => (event.auto.recipe.fields[0].value = "consent.0:")), []);
  assert.notDeepEqual(broken((event) => (event.auto.recipe.fields[0].value = "consent.0")), []);
  assert.notDeepEqual(broken((event) => (event.typo = 1)), []);
  assert.notDeepEqual(broken((event) => (event.answers = [{ label: "정답", text: "" }])), []);
  assert.notDeepEqual(broken((event) => (event.answers = [{ label: "정답", text: "X", url: "http://instagram.com" }])), []);
  assert.deepEqual(broken((event) => (event.answers = [{ label: "정답", text: "X", url: "https://www.instagram.com/x/" }])), []);
  assert.notDeepEqual(checkCatalog([base, base]), []);
});

test("채우고 멈추기 설명서: 질문 제목으로 찾는 칸과 글자로 찾는 체크", () => {
  const base = structuredClone(CATALOG.find((event) => event.auto));
  const manual = (change) => {
    const event = structuredClone(base);
    const recipe = event.auto.recipe;
    delete recipe.submit;
    recipe.stopBeforeSubmit = true;
    recipe.fields = [{ question: "이름을 알려", value: "profile.name" }];
    recipe.checks = [{ selector: "label", text: "동의합니다" }];
    change?.(recipe);
    return checkEvent(event);
  };
  assert.deepEqual(manual(), []);
  // 제출 버튼이 없으면 채우고 멈추기여야 한다.
  assert.notDeepEqual(manual((recipe) => delete recipe.stopBeforeSubmit), []);
  assert.notDeepEqual(manual((recipe) => (recipe.stopBeforeSubmit = "yes")), []);
  // 칸은 selector와 question 중 하나만 쓴다.
  assert.notDeepEqual(manual((recipe) => (recipe.fields[0].selector = "#name")), []);
  assert.notDeepEqual(manual((recipe) => (recipe.fields = [{ value: "profile.name" }])), []);
  assert.notDeepEqual(manual((recipe) => (recipe.fields[0].question = "")), []);
  assert.notDeepEqual(manual((recipe) => (recipe.checks[0].text = "")), []);
});

test("키 순서가 달라도 같은 내용으로 본다", () => {
  assert.equal(canonical({ a: 1, b: { c: 2, d: [3] } }), canonical({ b: { d: [3], c: 2 }, a: 1 }));
});

test("답변 모음: 정답 없는 주관식 칸에만, 겹치지 않게", async () => {
  const { needsInput } = await import("../src/lib/bulk.ts");
  const base = structuredClone(CATALOG.find((event) => event.auto));
  const withQuestion = (question) => {
    const event = structuredClone(base);
    event.auto.questions.push({ id: "pooltest", label: "기대평", hint: "", maxLength: 100, ...question });
    return checkEvent(event);
  };
  assert.deepEqual(withQuestion({ pool: ["기대돼요!", "꼭 가 보고 싶어요."] }), []);
  // 겹친 글, 빈 글, 칸보다 긴 글, 보기가 있는 칸, 개인 정보 질문, 미리 넣을 글자와 함께, 사람에 대한 질문 제목은 막는다.
  assert.notDeepEqual(withQuestion({ pool: ["기대돼요!", "기대돼요!"] }), []);
  assert.notDeepEqual(withQuestion({ pool: ["기대돼요!", " "] }), []);
  assert.notDeepEqual(withQuestion({ maxLength: 3, pool: ["기대돼요!"] }), []);
  assert.notDeepEqual(withQuestion({ options: ["예", "아니요"], pool: ["예"] }), []);
  assert.notDeepEqual(withQuestion({ personal: true, pool: ["서울"] }), []);
  assert.notDeepEqual(withQuestion({ prefill: "{profile.name}", pool: ["홍길동"] }), []);
  assert.notDeepEqual(withQuestion({ label: "사는 지역", pool: ["서울"] }), []);
  assert.notDeepEqual(withQuestion({ pool: [] }), []);
  // 공개 목록용 표시(pooled)는 설명서에 직접 적지 않는다.
  assert.notDeepEqual(withQuestion({ pooled: true }), []);
  // 답변 모음이 있는 칸은 한 번에 응모할 때 직접 답할 칸으로 세지 않는다.
  const question = { id: "q", label: "기대평", hint: "", maxLength: 100 };
  assert.equal(needsInput(question), true);
  assert.equal(needsInput({ ...question, pool: ["기대돼요!"] }), false);
  assert.equal(needsInput({ ...question, pooled: true }), false);
});
