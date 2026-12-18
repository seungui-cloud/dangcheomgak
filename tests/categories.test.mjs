// 경품 문구에서 경품 종류와 이모티콘을 찾는다.
import assert from "node:assert/strict";
import { test } from "node:test";
import { prizeEmoji, prizeKinds } from "../src/lib/categories.ts";

const kinds = (prize) => prizeKinds({ prize });

test("어디서 쓰는 경품인지로 나눈다", () => {
  assert.deepEqual(kinds("모바일 커피 쿠폰, 100명"), ["cafe"]);
  assert.deepEqual(kinds("뚜레쥬르 짠! 눈사람 케이크"), ["cafe"]);
  assert.deepEqual(kinds("네이버페이 포인트 5천 원"), ["point"]);
  assert.deepEqual(kinds("1만 원 상당 모바일 상품권"), ["voucher"]);
  assert.deepEqual(kinds("치킨 기프티콘 50명, 커피 기프티콘 300명"), ["cafe", "food"]);
  assert.deepEqual(kinds("소정의 상품, 10명"), []);
});

test("가게 전용 상품권은 그 가게 종류로만 본다", () => {
  assert.deepEqual(kinds("GS25 모바일 상품권 3천 원"), ["store"]);
  assert.deepEqual(kinds("커피·제과 상품권 1만 원"), ["cafe"]);
  assert.deepEqual(kinds("통합 온라인 상품권 3만 원 1명, 커피 기프티콘 200명"), ["cafe", "voucher"]);
});

test("이모티콘은 문구에서 먼저 나오는 경품을 따른다", () => {
  assert.equal(prizeEmoji({ prize: "치킨 기프티콘 50명, 커피 기프티콘 300명" }), "🍗");
  assert.equal(prizeEmoji({ prize: "케이크 쿠폰 15명, 커피 쿠폰 85명" }), "☕");
  assert.equal(prizeEmoji({ prize: "소정의 상품" }), "🎁");
});
