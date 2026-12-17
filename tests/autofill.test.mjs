// 설치된 Chrome으로 자동 입력 엔진을 검증한다. 모든 값은 테스트용 가짜 정보다.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";

const profile = {
  name: "김테스트", phone: "01012345678", email: "tester@example.com", birth: "1990-03-07",
  gender: "female", zip: "01234", address: "서울시 시험구 예제로 1", addressDetail: "101호", instagram: "@tester",
};

let browser;
before(async () => { browser = await chromium.launch({ channel: "chrome" }); });
after(() => browser?.close());

async function run(html, method = "fill", data = profile) {
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><body>${html}</body>`);
  await page.addScriptTag({ path: "extension/autofill.js" });
  const result = await page.evaluate(([name, p]) => DangcheomgakAutofill[name](p), [method, data]);
  const values = await page.evaluate(() =>
    Object.fromEntries([...document.querySelectorAll("input, select, textarea")].map((el) =>
      [el.name || el.id, ["checkbox", "radio"].includes(el.type) ? el.checked : el.value])));
  await page.close();
  return { ...result, values };
}

test("라벨이 연결된 기본 폼", async () => {
  const { values } = await run(`<form>
    <label>성함 <input name=a></label><label>휴대폰 번호 <input name=b placeholder="010-0000-0000"></label>
    <label>이메일 주소 <input name=c></label><label>생년월일 <input name=d maxlength=6></label></form>`);
  assert.deepEqual(values, { a: "김테스트", b: "010-1234-5678", c: "tester@example.com", d: "900307" });
});

test("라벨 없는 표와 세 칸으로 나뉜 번호", async () => {
  const { values } = await run(`<form><table>
    <tr><th>이름 <em>(필수)</em></th><td><input name=a></td></tr>
    <tr><th>연락처</th><td><select name=p1><option value="">선택</option><option>010</option></select> -
      <input name=p2 maxlength=4> - <input name=p3 maxlength=4></td></tr>
    <tr><th>이메일</th><td><input name=e1> @ <input name=e2></td></tr></table></form>`);
  assert.deepEqual(values, { a: "김테스트", p1: "010", p2: "1234", p3: "5678", e1: "tester", e2: "example.com" });
});

test("구글폼처럼 aria-labelledby만 있는 폼", async () => {
  const { values } = await run(`<form><div role=listitem><div id=q1>성명</div><input name=a aria-labelledby=q1></div>
    <div role=listitem><div id=q2>연락처를 적어주세요</div><input name=b aria-labelledby=q2></div></form>`);
  assert.deepEqual(values, { a: "김테스트", b: "01012345678" });
});

test("네이버 폼처럼 안내 문구만 있는 폼", async () => {
  const { values } = await run(`<form><div>1. 이 서비스의 이름은 무엇일까요?</div><textarea name=q placeholder="답변을 입력해주세요."></textarea>
    <div><input name=a placeholder="이름을 입력해주세요."></div>
    <div><input name=b type=tel placeholder="연락처를 입력해주세요. (-없이 번호만 입력)"></div>
    <div><input name=c type=email placeholder="이메일 주소를 입력해주세요."></div></form>`);
  assert.deepEqual(values, { q: "", a: "김테스트", b: "01012345678", c: "tester@example.com" });
});

test("주소는 상세주소 칸이 없으면 합쳐서 넣는다", async () => {
  const joined = await run(`<form><label>배송지 <textarea name=a></textarea></label></form>`);
  assert.equal(joined.values.a, "서울시 시험구 예제로 1 101호");
  const split = await run(`<form><label>우편번호 <input name=z readonly></label><label>주소 <input name=a></label>
    <label>상세주소 <input name=b></label></form>`);
  assert.deepEqual(split.values, { z: "", a: "서울시 시험구 예제로 1", b: "101호" });
  assert.ok(split.manual.some((text) => text.startsWith("우편번호")));
});

test("동까지만 묻는 거주지에는 전체 주소를 넣지 않는다", async () => {
  const { values, manual } = await run(`<form><strong>거주지</strong><p>응모자 거주지 동까지 작성</p><input name=a></form>`);
  assert.equal(values.a, "");
  assert.ok(manual.some((text) => text.startsWith("거주지")));
});

test("남의 정보, 인증번호, 퀴즈, 설문 칸은 비워 둔다", async () => {
  const { values, fields } = await run(`<form>
    <label>추천인 이름 <input name=a></label><label>친구 전화번호 <input name=b></label>
    <label>인증번호 <input name=c></label><label>주민등록번호 <input name=d></label>
    <label>비밀번호 <input name=e type=password></label><label>정답 <input name=user_name></label>
    <p>연락처</p><p>가장 좋았던 점은?</p><input name=g><label>이벤트 이름 <input name=h></label>
    <label>게시물 주소 <input name=i></label><input name=otp placeholder="휴대폰으로 받은 번호"></form>`);
  assert.deepEqual([...new Set(Object.values(values))], [""]);
  assert.deepEqual(fields, []);
});

test("숨은 칸과 이미 쓴 칸은 건드리지 않는다", async () => {
  const { values } = await run(`<form><label style="opacity:0">이름 <input name=a></label>
    <label style="position:absolute;left:-9999px">이메일 <input name=b></label>
    <label style="display:none">주소 <input name=c></label><label>성명 <input name=d value="직접 쓴 이름"></label></form>`);
  assert.deepEqual(values, { a: "", b: "", c: "", d: "직접 쓴 이름" });
});

test("동의와 제출은 대신하지 않고 알려준다", async () => {
  const { values, manual } = await run(`<form onsubmit="document.title='submitted'"><label>이름 <input name=a></label>
    <label><input type=checkbox name=agree> 개인정보 수집에 동의합니다</label>
    <label><input type=radio name=sex value=M>남</label><label><input type=radio name=sex value=F>여</label></form>`);
  assert.equal(values.agree, false);
  assert.equal(values.sex, true); // 마지막 라디오(여)
  assert.ok(manual.some((text) => text.startsWith("개인정보 동의")));
});

test("한 칸에 여러 정보를 물으면 직접 쓰도록 남긴다", async () => {
  const { values, manual } = await run(`<form><label>이름과 전화번호를 적어주세요 <input name=a></label></form>`);
  assert.equal(values.a, "");
  assert.equal(manual.length, 1);
});

test("scan은 페이지를 바꾸지 않는다", async () => {
  const { values, fields } = await run(`<form><label>이름 <input name=a></label></form>`, "scan");
  assert.equal(values.a, "");
  assert.deepEqual(fields, ["이름"]);
});

test("저장하지 않은 정보는 채우지 않는다", async () => {
  const { values } = await run(`<form><label>이메일 <input name=a></label></form>`, "fill", { ...profile, email: "" });
  assert.equal(values.a, "");
});
