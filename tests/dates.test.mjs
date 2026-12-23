import assert from "node:assert/strict";
import { test } from "node:test";
import { formatTime, isClosed } from "../src/lib/dates.ts";

const day = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
};
const at = (hour, minute = 0) => {
  const now = new Date();
  now.setHours(hour, minute, 0, 0);
  return now;
};

test("마감 시각: 마감일 당일에는 그 시각부터 마감", () => {
  const event = { deadline: day(0), deadlineTime: "18:00" };
  assert.equal(isClosed(event, at(17, 59)), false);
  assert.equal(isClosed(event, at(18, 0)), true);
  assert.equal(isClosed({ deadline: day(0) }, at(23, 59)), false, "시각이 없으면 그날 끝까지");
});

test("마감 시각: 다른 날은 날짜로만 본다", () => {
  assert.equal(isClosed({ deadline: day(1), deadlineTime: "09:00" }, at(23)), false);
  assert.equal(isClosed({ deadline: day(-1) }, at(0)), true);
  assert.equal(isClosed({ deadline: "" }), false, "마감일을 모르면 열려 있음");
});

test("마감 시각 표시", () => {
  assert.equal(formatTime("18:00"), "오후 6시");
  assert.equal(formatTime("09:30"), "오전 9시 30분");
  assert.equal(formatTime("12:00"), "낮 12시");
  assert.equal(formatTime("23:30"), "밤 11시 30분");
  assert.equal(formatTime("14:00"), "오후 2시");
});
