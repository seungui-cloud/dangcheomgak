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
  assert.notDeepEqual(broken((event) => (event.typo = 1)), []);
  assert.notDeepEqual(broken((event) => (event.answers = [{ label: "정답", text: "" }])), []);
  assert.notDeepEqual(broken((event) => (event.answers = [{ label: "정답", text: "X", url: "http://instagram.com" }])), []);
  assert.deepEqual(broken((event) => (event.answers = [{ label: "정답", text: "X", url: "https://www.instagram.com/x/" }])), []);
  assert.notDeepEqual(checkCatalog([base, base]), []);
});

test("키 순서가 달라도 같은 내용으로 본다", () => {
  assert.equal(canonical({ a: 1, b: { c: 2, d: [3] } }), canonical({ b: { d: [3], c: 2 }, a: 1 }));
});
