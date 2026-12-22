// 직접 응모로 연 페이지에서 앱이 접수됐다고 볼 문구
import assert from "node:assert/strict";
import { test } from "node:test";
import { doneMarkers } from "../src/lib/manual.ts";

const NAVER = { selector: "body", text: "답변이 제출되었습니다" };

test("네이버 폼은 기본 접수 문구를 보고, 설명서에 적힌 문구가 있으면 그것도 본다", () => {
  assert.deepEqual(doneMarkers({}, "https://form.naver.com/response/abc"), [NAVER]);
  const custom = { selector: "body", text: "참여해주셔서 감사합니다" };
  assert.deepEqual(doneMarkers({ auto: { recipe: { done: custom } } }, "https://form.naver.com/response/abc"), [custom, NAVER]);
  assert.deepEqual(doneMarkers({ auto: { recipe: { done: NAVER } } }, "https://form.naver.com/response/abc"), [NAVER]);
});

test("다른 사이트는 설명서의 문구만 본다(구글 폼의 응답 기록 화면은 앱이 주소로 알아본다)", () => {
  assert.deepEqual(doneMarkers({}, "https://docs.google.com/forms/d/e/x/viewform"), []);
  assert.deepEqual(doneMarkers({}, "주소 아님"), []);
});
