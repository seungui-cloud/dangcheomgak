// 자동 응모 확인 화면. 확장 프로그램과 앱이 함께 쓰며, 서로 다른 부분은 platform.js에 있다.
const $ = (id) => document.getElementById(id);
// 주소의 #는 '이벤트 id' 또는 사이트에서 고른 사람까지 담은 'id:사람'이다.
// 앱이 여러 이벤트를 한 번에 응모할 때는 #_bulk다(이벤트 id에는 _가 없다).
const [eventId, wantedPerson] = decodeURIComponent(location.hash.slice(1)).split(":");
const BULK = "_bulk";

const LABELS = {
  name: "이름", phone: "휴대폰 번호", email: "이메일", birth: "생년월일", gender: "성별",
  zip: "우편번호", address: "주소", addressDetail: "상세주소", instagram: "인스타그램 아이디",
  youtube: "유튜브 채널명",
};
const SHOWN = { gender: { female: "여성", male: "남성" } };

function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/** 안내를 화면 위쪽에 보여 준다. done이면 응모 완료로 눈에 띄게 하고, 결과는 맨 위로 올려 보여 준다. */
function say(text, { done = false, top = false } = {}) {
  $("message").textContent = text;
  $("message").hidden = !text;
  $("message").classList.toggle("done", done);
  if (top) {
    // 결과를 보여 줄 때는 '당첨각으로 돌아가기'를 맨 아래 대신 안내 바로 밑에 둔다(긴 목록 끝까지 내리지 않게).
    $("message").after($("back"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

/**
 * 자동 응모가 실패하면 안내 아래에 '이 문제 알리기'를 띄운다. 누르면 실패 기록(이벤트, 안내 문구)을 보낸다.
 * 앱이 단계와 열려 있던 페이지 주소를 덧붙인다. 내 정보는 담지 않는다. 확장 프로그램은 보낼 곳이 없어 띄우지 않는다.
 */
function offerReport({ eventIds, messages }) {
  $("report")?.remove();
  if (!Platform.report) return;
  const button = element("button", { id: "report", type: "button", className: "report", textContent: "🚩 이 문제 알리기" });
  button.onclick = async () => {
    button.disabled = true;
    button.textContent = "보내고 있어요…";
    try {
      await Platform.report({ eventId: eventIds[0], log: { eventIds, messages } });
      button.textContent = "✅ 알려 주셔서 고마워요. 확인해서 고칠게요.";
      button.classList.add("sent");
    } catch (error) {
      button.disabled = false;
      button.textContent = `🚩 다시 보내기 (${error.message})`;
    }
  };
  $("message").after(button);
}

function today() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

/** 마감됐는지. 마감일이 지났거나, 마감일 당일에 마감 시각(deadlineTime, "18:00")이 지났으면 마감 */
function isClosed(event) {
  if (!event.deadline || event.deadline > today()) return false;
  if (event.deadline < today()) return true;
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return Boolean(event.deadlineTime) && time >= event.deadlineTime;
}

/** 설명서의 값 이름에 실제 값을 연결한다. agreed는 동의마다 체크했는지(consent.<번호>: 체크했으면 "1") */
function collectValues(profile, answers, agreed = []) {
  const { phone, otherPhones, ...rest } = profile;
  return {
    "profile.phone": phone,
    ...Object.fromEntries(Object.entries(rest).map(([key, value]) => [`profile.${key}`, value])),
    "phone.1": phone.slice(0, 3),
    "phone.2": phone.slice(3, -4),
    "phone.3": phone.slice(-4),
    ...Object.fromEntries(Object.entries(answers).map(([key, value]) => [`answer.${key}`, value])),
    ...Object.fromEntries(agreed.map((checked, index) => [`consent.${index}`, checked ? "1" : ""])),
  };
}

/** 동의 이름 뒤에 필수·선택을 붙인다. */
const consentTitle = ({ label, optional }) => `${label} ${optional ? "(선택)" : "(필수)"}`;

/** 동의 칸들. 확인 화면을 그릴 때 만들고, 응모할 때 체크했는지 읽는다. */
let consentBoxes = [];

const formatPhone = (phone) => phone.replace(/^(\d{3})(\d{3,4})(\d{4})$/, "$1-$2-$3");

/** 번호가 여럿이면 이번 응모에 쓸 번호를 고른다. 처음에는 기본 번호 */
function phoneChoice(profile) {
  const phones = [profile.phone, ...(profile.otherPhones ?? "").split(",")].filter(Boolean);
  if (phones.length < 2) return formatPhone(profile.phone);
  return element(
    "span",
    { className: "phones" },
    ...phones.map((phone, index) =>
      element(
        "label",
        { className: "option" },
        element("input", { type: "radio", name: "__phone", value: phone, checked: index === 0 }),
        element("span", { textContent: index === 0 ? `${formatPhone(phone)} (기본)` : formatPhone(phone) }),
      ),
    ),
  );
}

const missingOf = (event, person) => event.fields.filter((field) => !person.profile?.[field]);

/** 응모할 수 있는 사람: 나와 함께 응모할 사람들. key는 중복 응모 기록에 쓴다. */
function peopleOf(profile) {
  if (!profile) return [];
  const { companions = [], ...me } = profile;
  return [
    { key: eventId, label: me.name ? `나 (${me.name})` : "나", profile: me },
    ...companions.map((person) => ({ key: `${eventId}:${person.id}`, label: `${person.relation} (${person.name})`, profile: person })),
  ];
}

function renderProfile(fields, person) {
  $("profile").replaceChildren(
    ...fields.flatMap((field) => [
      element("dt", { textContent: LABELS[field] ?? field }),
      field === "phone"
        ? element("dd", {}, phoneChoice(person.profile))
        : element("dd", { textContent: SHOWN[field]?.[person.profile[field]] ?? person.profile[field] }),
    ]),
  );
}

function renderPeople(event, people, submitted, selected, onPick) {
  $("people").hidden = people.length < 2;
  $("personList").replaceChildren(
    ...people.map((person) => {
      const missing = missingOf(event, person);
      const notes = [
        submitted.includes(person.key) ? "이미 제출함" : "",
        missing.length > 0 ? `정보 부족: ${missing.map((field) => LABELS[field] ?? field).join(", ")}` : "",
      ].filter(Boolean);
      const input = element("input", { type: "radio", name: "__person", value: person.key, checked: person.key === selected });
      input.onchange = () => onPick(person.key);
      return element(
        "label",
        { className: "option" },
        input,
        element("span", { textContent: person.label }, element("small", { textContent: notes.join(" · ") })),
      );
    }),
  );
}

/**
 * 보기가 있는 질문마다 보기 하나를 무작위로 고른다. 누를 때마다 다시 고른다.
 * 보기가 똑같은 질문들(예: '뉴스 3개 고르기')은 서로 다른 보기를 고른다.
 */
/**
 * 사는 곳·자격(도민·구민 여부)이나 이용해 본 적이 있는지처럼 그 사람에 대한 사실을 묻는 질문.
 * 무작위로 고르면 사실과 다른 답(예: 용인에 사는데 '여수시')이 들어가므로 무작위 고르기는 건드리지 않고 직접 고르게 한다.
 * 내 정보로 고를 수 있는 질문(성별·연령대·시·도)은 그 전에 미리 골라진다.
 */
const FACT_WORDS = /거주|사는 곳|사는 지역|사는 동네|사나요|살고|사시는|도민|구민|시민인|생활권|이용한 적|이용해 본 적|써 본 적|가 본 적|방문한 적|참여한 적|본 적이/;
const isFactQuestion = (question) => FACT_WORDS.test(question.label);

function pickRandomly(questions) {
  // 내 정보로 고른 질문(성별·연령대·거주 지역)과 사실을 묻는 질문은 그대로 둔다.
  const mine = (id) => document.querySelector(`fieldset[data-profile][data-id="${CSS.escape(id)}"]`);
  for (const [id, value] of Object.entries(randomAnswers(questions.filter((question) => !mine(question.id) && !isFactQuestion(question))))) {
    const radio = [...document.getElementsByName(id)].find((input) => input.value === value);
    if (radio) radio.checked = true;
  }
}

/**
 * 무작위로 고른 뒤 다음에 할 곳으로 옮긴다.
 * 비어 있는 필수 주관식 칸이 있으면 모두 '직접 적어 주세요'로 표시하고 첫 칸으로(입력할 수 있게 커서도 둔다),
 * 없으면 체크 안 한 필수 동의로, 다 됐으면 응모 버튼으로. 표시는 그 칸에 글자를 쓰면 사라진다.
 */
function moveToNext() {
  const blanks = [...$("questions").querySelectorAll("input[type=text], textarea")].filter(
    (input) => input.required && !input.value.trim(),
  );
  for (const label of $("questions").querySelectorAll("label.question")) {
    label.classList.toggle("todo", blanks.some((input) => label.contains(input)));
  }
  if (blankGuide) return blankGuide.move({ fromStart: true });
  const blank = blanks[0];
  const consentLeft = consentBoxes.some((box) => box.required && !box.checked);
  const target = blank ?? (consentLeft ? $("consents").closest("section") : $("primary"));
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  if (blank) blank.focus({ preventScroll: true });
}

/** 하나씩 응모 화면의 '다음 빈칸으로' 버튼(start에서 만든다) */
let blankGuide = null;

/**
 * 응모 전에 이벤트 페이지 밖에서 직접 해야 하는 일(채널 구독, 팔로우, 게시물 읽기 등).
 * 이벤트의 tasks 중 주소가 있는 것만 '열기' 버튼과 함께 보여 준다. 없으면 null.
 */
function taskBox(event) {
  const tasks = (event.tasks ?? []).filter((task) => typeof task === "object" && /^https?:\/\//.test(task.url ?? ""));
  if (tasks.length === 0 || !Platform.open) return null;
  return element(
    "div",
    { className: "tasks" },
    element("p", { className: "tasks-title", textContent: "📌 응모 전에 먼저 해 주세요" }),
    ...tasks.map((task) =>
      element(
        "div",
        { className: "task" },
        element("span", { textContent: task.text }),
        element("button", {
          type: "button",
          className: "task-open",
          textContent: "열기 ↗",
          onclick: () => Platform.open(task.url).catch((error) => say(error.message)),
        }),
      ),
    ),
  );
}

/** 질문 칸이 비어 있는지: 보기는 아무것도 안 골랐을 때, 주관식은 글자가 없을 때. 필수가 아닌 칸은 비어 있어도 된다. */
function isBlankQuestion(node) {
  const inputs = [...node.querySelectorAll("input[type=radio], input[type=text], textarea")];
  if (inputs.length === 0 || !inputs.some((input) => input.required)) return false;
  return inputs[0].type === "radio" ? !inputs.some((input) => input.checked) : !inputs[0].value.trim();
}

/**
 * 빈칸이 둘 이상인 화면 아래에 띄우는 '다음 빈칸으로 (남은 N개)' 버튼.
 * 지금 칸을 채워야 다음 빈칸으로 간다(채우기 전에는 버튼이 '이 칸을 채우면 다음으로'로 잠긴다).
 * 다 채우면 '응모하러 가기'로 동의·응모 버튼에 데려가고, 응모 버튼이 화면에 보이면 숨는다.
 * 누를 때 포커스를 빼앗지 않아 글자 쓰던 칸의 키보드가 닫히지 않는다. 한 줄 칸의 키보드 '다음'(Enter)도 같다.
 * blanks: 비어 있는 질문 칸들(화면 순서), finish: 다 채웠을 때 갈 곳
 */
function nextBlankGuide({ blanks, finish }) {
  let current = null;
  let primaryInView = false;
  // 보기를 처음 고른 질문들(다시 바꿀 때는 자동으로 넘기지 않으려고 기억한다).
  const answered = new WeakSet();
  const button = element("button", { type: "button", className: "next-blank", hidden: true, onclick: () => move() });
  button.addEventListener("pointerdown", (pointer) => pointer.preventDefault());
  document.body.append(button);
  // 처음에 빈칸이 둘 이상일 때만 띄운다.
  const shown = blanks().length > 1;

  function update() {
    const list = blanks();
    const waiting = current !== null && list.includes(current);
    button.disabled = waiting;
    button.textContent = waiting
      ? `이 칸을 채우면 다음으로 (남은 ${list.length}개)`
      : list.length > 0
        ? `다음 빈칸으로 ↓ (남은 ${list.length}개)`
        : "다 채웠어요 · 응모하러 가기 ↓";
    // 응모하는 중(응모 버튼이 잠김)이거나 응모를 마쳐 폼을 닫았으면 숨긴다.
    const over = document.body.classList.contains("running") || $("form").hidden || $("primary").disabled;
    button.hidden = !shown || (list.length === 0 && primaryInView) || over;
    document.body.classList.toggle("has-next", !button.hidden);
  }

  /** 지금 칸 다음의 빈칸으로(끝이면 처음 빈칸으로) 옮긴다. 지금 칸이 비어 있으면 그 칸에 머문다. 남은 빈칸 수를 돌려준다. */
  function move({ fromStart = false } = {}) {
    if (fromStart) current = null;
    const list = blanks();
    const following = (node) => current !== null && current.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING;
    const next = current !== null && list.includes(current) ? current : (list.find(following) ?? list[0]);
    (next ?? finish()).scrollIntoView({ behavior: "smooth", block: "center" });
    if (next) {
      current = next;
      next.querySelector("input[type=text], textarea")?.focus({ preventScroll: true });
    }
    update();
    return list.length;
  }

  const scope = $("questions");
  const follow = ({ target }) => {
    current = target.closest?.(".question") ?? current;
    update();
  };
  scope.addEventListener("input", update);
  scope.addEventListener("change", (event) => {
    follow(event);
    // 보기(라디오)를 처음 고르면 스크롤 없이 다음 빈칸으로(마지막이면 동의·응모 버튼으로).
    // 주관식은 글자를 쓰는 중이라 넘기지 않고, 이미 고른 보기를 바꿀 때도 넘기지 않는다.
    const question = event.target.closest?.(".question");
    if (event.target.matches?.("input[type=radio]") && question && !answered.has(question)) {
      answered.add(question);
      setTimeout(() => move(), 200);
    }
  });
  scope.addEventListener("focusin", follow);
  scope.addEventListener("keydown", (key) => {
    if (key.key !== "Enter" || key.isComposing || !key.target.matches(".question input[type=text]")) return;
    key.preventDefault();
    if (key.target.value.trim()) move();
  });
  new IntersectionObserver(([entry]) => {
    primaryInView = entry.isIntersecting;
    update();
  }).observe($("primary"));
  // 응모 버튼이 잠기거나 풀릴 때, 폼이 닫힐 때도 다시 그린다.
  const watch = new MutationObserver(update);
  watch.observe($("primary"), { attributes: true, attributeFilter: ["disabled"] });
  watch.observe($("form"), { attributes: true, attributeFilter: ["hidden"] });
  // 키보드가 올라와 화면이 줄면 쓰던 칸이 아래 버튼에 가려진다. 그 칸을 다시 가운데로 올린다.
  window.addEventListener("resize", () => {
    const active = document.activeElement;
    if (active?.matches("input[type=text], textarea") && scope.contains(active)) {
      active.closest(".question")?.scrollIntoView({ block: "center" });
    }
  });
  update();
  return { move, update };
}

/**
 * 내 정보를 섞어 적는 주관식 칸(prefill)을 고른 사람과 번호로 채운다. 예: 이름과 전화번호를 한 칸에 받는 폼.
 * 사용자가 고쳐 쓴 칸은 건드리지 않는다.
 */
function fillPrefills(profile) {
  const phone = document.querySelector("input[name=__phone]:checked")?.value ?? profile.phone ?? "";
  const values = collectValues({ ...profile, phone }, {});
  for (const input of $("questions").querySelectorAll("[data-prefill]")) {
    if (input.value && input.value !== input.dataset.filled) continue;
    const text = prefillText(input.dataset.prefill, values);
    input.value = text.slice(0, input.maxLength > 0 ? input.maxLength : undefined);
    input.dataset.filled = input.value;
  }
}

/**
 * 성별·연령대·거주 지역 질문을 고른 사람의 정보로 미리 고른다(profileAnswer). 사용자가 직접 바꾼 답은 건드리지 않는다.
 * 사람을 바꾸면 그 사람 정보로 다시 고른다.
 */
function fillProfileAnswers(questions, profile) {
  for (const question of questions) {
    const node = document.querySelector(`fieldset[data-id="${CSS.escape(question.id)}"]`);
    if (!node) continue;
    const checked = node.querySelector("input:checked");
    // 사용자가 직접 고른 답이면 두고, 비어 있거나 전에 내 정보로 고른 답이면 바꾼다.
    if (checked && checked.value !== node.dataset.profile) continue;
    const value = profileAnswer(question, profile);
    if (checked) checked.checked = false;
    delete node.dataset.profile;
    const radio = value && [...node.querySelectorAll("input")].find((input) => input.value === value);
    if (radio) {
      radio.checked = true;
      node.dataset.profile = value;
    }
    node.querySelector(".profile-note")?.remove();
    if (radio) node.querySelector("legend").after(element("small", { className: "profile-note", textContent: "내 정보로 골랐어요" }));
  }
}

/** 내 정보를 섞어 적는 칸의 글자. 값이 하나라도 없으면 ""(사용자에게 맡긴다). */
function prefillText(template, values) {
  const keys = [...template.matchAll(/\{([^}]+)\}/g)].map(([, key]) => key);
  return keys.every((key) => values[key]) ? template.replace(/\{([^}]+)\}/g, (_, key) => values[key]) : "";
}

const SIDO = {
  서울: ["서울", "서울시", "서울특별시"], 부산: ["부산", "부산시", "부산광역시"], 대구: ["대구", "대구시", "대구광역시"],
  인천: ["인천", "인천시", "인천광역시"], 광주: ["광주", "광주시", "광주광역시"], 대전: ["대전", "대전시", "대전광역시"],
  울산: ["울산", "울산시", "울산광역시"], 세종: ["세종", "세종시", "세종특별자치시"], 경기: ["경기", "경기도"],
  강원: ["강원", "강원도", "강원특별자치도"], 충북: ["충북", "충청북도"], 충남: ["충남", "충청남도"],
  전북: ["전북", "전라북도", "전북특별자치도"], 전남: ["전남", "전라남도"], 경북: ["경북", "경상북도"],
  // 2026년 7월 광주와 전남이 합쳐졌다. 새 주소는 이 이름으로 시작한다.
  전남광주: ["전남광주", "전남광주통합특별시"],
  경남: ["경남", "경상남도"], 제주: ["제주", "제주도", "제주특별자치도"],
};
/** 보기 글자에서 앞의 번호(①, 1., 1))와 띄어쓰기를 뺀다. */
const bareOption = (option) => option.replace(/^\s*([①-⑳]|\d+[.)])\s*/, "").replace(/\s+/g, "");
/** 주소의 첫 낱말로 시·도를 알아낸다(예: '경기 용인시 …', '서울특별시 …'). 모르면 null */
function sidoOf(address) {
  const first = (address ?? "").trim().split(/\s+/)[0] ?? "";
  return Object.keys(SIDO).find((key) => SIDO[key].includes(first)) ?? null;
}
/** 생년월일(YYYY-MM-DD)로 오늘 기준 만 나이. 모르면 null */
function ageOf(birth) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birth ?? "");
  if (!match) return null;
  const today = new Date();
  const [year, month, day] = match.slice(1).map(Number);
  return today.getFullYear() - year - (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day) ? 1 : 0);
}
/** 연령대 보기 하나가 그 나이에 맞는지. '30대', '60대 이상', '20세 미만', '30~39세', '만 19세 이하' 등 */
function ageFits(option, age) {
  const text = bareOption(option);
  // '20~30대'는 20대부터 30대까지(20~39세)다.
  let match = /(\d+)(?:세|대)?[~∼-](\d+)(세|대)?/.exec(text);
  if (match) return age >= Number(match[1]) && age <= Number(match[2]) + (match[3] === "대" ? 9 : 0);
  match = /(\d+)대(이상|이하)?/.exec(text);
  if (match) {
    const decade = Number(match[1]);
    if (match[2] === "이상") return age >= decade;
    if (match[2] === "이하") return age < decade + 10;
    return age >= decade && age < decade + 10;
  }
  match = /(\d+)세(이상|이하|미만|초과)/.exec(text);
  if (match) {
    const n = Number(match[1]);
    return { 이상: age >= n, 이하: age <= n, 미만: age < n, 초과: age > n }[match[2]];
  }
  return false;
}
/**
 * 성별·연령대·거주 시·도를 묻는 보기 질문이면 내 정보(성별, 생년월일, 주소)로 고른 보기. 정확히 하나만 맞을 때만, 아니면 null.
 * 사용자는 확인 화면에서 바꿀 수 있다.
 */
function profileAnswer(question, profile) {
  const options = question.options ?? [];
  if (options.length === 0 || !profile) return null;
  const label = question.label;
  const only = (found) => (found.length === 1 ? found[0] : null);
  if (/성별/.test(label) && profile.gender) {
    const word = profile.gender === "male" ? "남" : "여";
    return only(options.filter((option) => bareOption(option).startsWith(word)));
  }
  if (/연령|나이/.test(label)) {
    const age = ageOf(profile.birth);
    return age === null ? null : only(options.filter((option) => ageFits(option, age)));
  }
  if (/거주|사는 지역|살고 계신|사시는/.test(label)) {
    const sido = sidoOf(profile.address);
    if (!sido) return null;
    // 시·도 이름과 같은 보기가 있으면 그것, 없으면 '수도권(서울·인천·경기)'처럼 그 시·도 이름이 든 보기가 하나일 때 그것
    const exact = options.filter((option) => SIDO[sido].includes(bareOption(option)));
    if (exact.length > 0) return only(exact);
    return only(options.filter((option) => bareOption(option).includes(sido)));
  }
  return null;
}

/** 보기가 있는 질문마다 무작위로 고른 보기. 보기가 똑같은 질문들은 서로 다른 보기를 받는다. */
function randomAnswers(questions) {
  const groups = new Map();
  for (const question of questions.filter(({ options }) => options?.length > 0)) {
    const key = JSON.stringify(question.options);
    groups.set(key, [...(groups.get(key) ?? []), question]);
  }
  const answers = {};
  for (const [key, group] of groups) {
    const options = JSON.parse(key);
    // 섞은 뒤 앞에서부터 나눠 준다. 질문이 보기보다 많으면 다시 처음부터 쓴다.
    for (let i = options.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    group.forEach(({ id }, index) => (answers[id] = options[index % options.length]));
  }
  return answers;
}

/** 답변 모음이 있는 주관식 칸(pooled). 서버에서 글 하나를 받아 채운다. */
const isPooled = (question) => question.pooled === true && !(question.options?.length > 0);
/** 응모 기록 키(이벤트 id 또는 '이벤트 id:사람 id')에서 사람 부분. 나는 me */
const personPart = (key) => (key.includes(":") ? key.slice(key.lastIndexOf(":") + 1) : "me");

/**
 * 답변 모음 글을 서버에서 받는다. wanted: [{ event, person }]. 돌려주는 것: { 이벤트 id: { 칸 id: 글 } }
 * 같은 휴대폰·같은 사람이면 다시 물어도 같은 글이 온다. 모음을 다 썼거나, 인터넷이 안 되거나,
 * 이 기능이 없는 플랫폼이면 그 칸은 빠지고 사용자가 직접 적는다.
 */
async function claimPooled(wanted) {
  const requests = wanted
    .map(({ event, person }) => ({ eventId: event.id, person, questionIds: event.auto.questions.filter(isPooled).map(({ id }) => id) }))
    .filter(({ questionIds }) => questionIds.length > 0);
  if (requests.length === 0 || !Platform.claimAnswers) return {};
  const answers = await Platform.claimAnswers(requests).catch((error) => (console.warn("[당첨각] 답변 모음", error), null));
  return answers && typeof answers === "object" ? answers : {};
}

/**
 * 제출 직전에 답변 모음 칸에 넣은 글을 서버에 알린다. 받은 글 그대로면 그 자리를 확정하고, 고쳐 썼으면 돌려준다.
 * 돌려주는 것: 다른 사람에게 가 버린 칸 id들(잡아 둔 1시간이 지난 경우). 알릴 수 없으면(예전 플랫폼·인터넷 문제) 빈 배열로 그냥 낸다.
 */
async function settlePooled(event, person, values) {
  const answers = Object.fromEntries(
    event.auto.questions.filter(isPooled).filter(({ id }) => id in values).map(({ id }) => [id, values[id] || null]),
  );
  if (Object.keys(answers).length === 0 || !Platform.settleAnswers) return [];
  const result = await Platform.settleAnswers([{ eventId: event.id, person, answers }]).catch(
    (error) => (console.warn("[당첨각] 답변 모음 확정", error), null),
  );
  return Array.isArray(result?.[event.id]) ? result[event.id] : [];
}

function render(event) {
  const { title, host, auto } = event;
  $("host").textContent = host;
  $("title").textContent = title;
  // 채널 구독처럼 응모 전에 직접 할 일이 있으면 질문 위에 함께 보여 준다.
  const tasks = taskBox(event);
  if (tasks) $("questions").before(element("section", { className: "tasks-section" }, tasks));
  const hasOptions = auto.questions.some(({ options }) => options?.length > 0);
  const random = element("button", {
    type: "button",
    className: "random",
    textContent: "🎲 보기 무작위로 고르기",
    onclick: () => {
      pickRandomly(auto.questions);
      const facts = auto.questions.filter((question) => question.options?.length > 0 && isFactQuestion(question));
      say(
        facts.length > 0
          ? "보기를 무작위로 골랐어요. 사는 곳·이용 경험처럼 사실을 묻는 질문은 직접 골라 주세요. 다시 누르면 새로 골라요."
          : "보기를 무작위로 골랐어요. 확인하고 원하면 바꿔 주세요. 다시 누르면 새로 골라요.",
      );
      moveToNext();
    },
  });
  $("questions").replaceChildren(
    ...(hasOptions ? [random] : []),
    ...auto.questions.map(({ id, label, hint, multiline, maxLength, options, optional, prefill }) => {
      const title = optional ? `${label} (선택)` : label;
      if (options) {
        const node = element(
          "fieldset",
          { className: "question" },
          element("legend", { textContent: title }),
          element("small", { textContent: hint }),
          ...options.map((option) =>
            element(
              "label",
              { className: "option" },
              element("input", { type: "radio", name: id, value: option, required: !optional }),
              element("span", { textContent: option }),
            ),
          ),
        );
        node.dataset.id = id;
        return node;
      }
      const input = element(multiline ? "textarea" : "input", { name: id, required: !optional, maxLength });
      if (prefill) input.dataset.prefill = prefill;
      if (multiline) input.rows = 4;
      else input.type = "text";
      return element("label", { className: "question" }, title, element("small", { textContent: hint }), input);
    }),
  );
  // '직접 적어 주세요' 표시는 그 칸에 글자를 쓰면 지운다.
  $("questions").oninput = ({ target }) => {
    if (target.value?.trim()) target.closest("label.question")?.classList.remove("todo");
  };
  // 질문이 없는 이벤트는 빈 칸을 보이지 않는다.
  $("questions").hidden = auto.questions.length === 0;
  // 필수 동의만 체크하면 응모할 수 있다. 선택 동의는 체크했을 때만 폼에 넣는다(consent.<번호> 값).
  const boxes = auto.consents.map(({ optional }) => element("input", { type: "checkbox", required: !optional }));
  consentBoxes = boxes;
  // 모두 동의: 동의가 둘 이상이면 선택 동의까지 한 번에 체크한다. 하나씩 바꾸면 모두 동의도 따라 바뀐다.
  const all = element("input", { type: "checkbox", id: "all-consents" });
  all.onchange = () => boxes.forEach((box) => (box.checked = all.checked));
  boxes.forEach((box) => (box.onchange = () => (all.checked = boxes.every((item) => item.checked))));
  $("consents").replaceChildren(
    ...(boxes.length > 1
      ? [element("label", { className: "consent all" }, all, element("span", { textContent: "모두 동의해요" }))]
      : []),
    ...auto.consents.map((consent, index) =>
      element(
        "label",
        { className: "consent" },
        boxes[index],
        element("span", {}, consentTitle(consent), element("small", { textContent: consent.detail })),
      ),
    ),
  );
  // 채우고 멈추기: 로그인이나 사진 첨부는 사용자가 하고, 제출도 직접 누른다.
  if (auto.recipe.stopBeforeSubmit) {
    $("primary").textContent = "동의하고 채우기";
    $("hint").textContent =
      "누르면 이벤트 페이지가 열려요. 로그인이 필요하면 먼저 로그인해 주세요. 아는 칸을 채운 뒤 멈추니, 남은 칸을 채우고 직접 제출해 주세요.";
  }
  $("form").hidden = false;
}

/** 앱은 남은 자동 응모 횟수가 없으면 응모를 시작하기 전에 광고를 보여 준다. 누르기 전에 알린다. 확장은 광고가 없다. */
async function showAdNotice(count) {
  if (!Platform.adNoticeFor) return;
  const notice = await Platform.adNoticeFor(count).catch(() => null);
  let card = $("adNotice");
  if (!card) {
    card = element("div", { id: "adNotice", className: "ad-notice" });
    $("primary").before(card);
  }
  card.hidden = !notice;
  if (!notice) return;
  // 예전 앱은 한 줄 글자로 준다.
  const { title, detail, icon = "📺" } = typeof notice === "string" ? { title: notice, detail: "" } : notice;
  card.replaceChildren(
    element("span", { className: "ad-icon", textContent: icon, ariaHidden: "true" }),
    element("div", {}, element("strong", { textContent: title }), ...(detail ? [element("small", { textContent: detail })] : [])),
  );
}

async function start() {
  const loaded = await Platform.load(eventId);
  const { event, profile } = loaded;
  // 예전 앱·확장은 제출 여부를 true/false로만 준다.
  let submitted = Array.isArray(loaded.submitted) ? loaded.submitted : loaded.submitted ? [eventId] : [];
  if (!event?.auto) throw new Error("자동 응모를 지원하지 않는 이벤트예요.");
  if (isClosed(event)) throw new Error("마감된 이벤트예요.");

  const people = peopleOf(profile);
  if (people.length === 0 || people.every((person) => missingOf(event, person).length > 0)) {
    const missing = people.length === 0 ? event.fields : missingOf(event, people[0]);
    throw new Error(`내 정보에서 먼저 저장해 주세요: ${missing.map((field) => LABELS[field] ?? field).join(", ")}`);
  }
  const wanted = wantedPerson && people.find((person) => person.key === `${eventId}:${wantedPerson}`);
  let selected = (wanted ?? people.find((person) => missingOf(event, person).length === 0) ?? people[0]).key;
  const personOf = () => people.find((person) => person.key === selected);
  // 답변 모음 글은 사람마다 한 번만 받아 둔다.
  const pooled = new Map();
  async function fillPooled(key) {
    if (!event.auto.questions.some(isPooled)) return;
    if (!pooled.has(key)) pooled.set(key, claimPooled([{ event, person: personPart(key) }]).then((answers) => answers[event.id] ?? {}));
    const texts = await pooled.get(key);
    if (selected !== key) return;
    for (const question of event.auto.questions.filter(isPooled)) {
      const input = $("questions").querySelector(`[name="${CSS.escape(question.id)}"]`);
      // 사용자가 고쳐 쓴 칸은 두고, 비어 있거나 전에 채운 글이면 이 사람의 글로 바꾼다.
      if (!input || (input.value && input.value !== input.dataset.filled)) continue;
      input.value = (texts[question.id] ?? "").slice(0, input.maxLength > 0 ? input.maxLength : undefined);
      input.dataset.filled = input.value;
      pooledNote(input);
    }
    blankGuide?.update();
  }

  /** 답변 모음 글을 넣은 칸 아래에 안내와 '지우고 직접 쓰기'를 단다. 글이 없으면 뗀다. */
  function pooledNote(input) {
    input.parentElement.querySelector(".pooled-note")?.remove();
    if (!input.value) return;
    const clear = element("button", { type: "button", className: "pooled-clear", textContent: "지우고 직접 쓰기" });
    clear.onclick = () => {
      input.value = "";
      input.dataset.filled = "";
      note.remove();
      input.focus();
      blankGuide?.update();
    };
    const note = element("small", { className: "pooled-note" }, "💬 준비된 답변을 1시간 맡아 둬요. 고쳐 써도 돼요. ", clear);
    input.after(note);
  }

  function pick(key) {
    selected = key;
    renderPeople(event, people, submitted, selected, pick);
    renderProfile(event.fields, personOf());
    fillPrefills(personOf().profile);
    fillProfileAnswers(event.auto.questions, personOf().profile);
    fillPooled(key);
    blankGuide?.update();
    say(submitted.includes(key) ? "이 사람으로 이미 한 번 제출한 이벤트예요. 1인 1회라면 다시 응모하지 마세요." : "");
  }
  render(event);
  pick(selected);
  showAdNotice(1);
  blankGuide = nextBlankGuide({
    blanks: () => [...$("questions").querySelectorAll(".question")].filter(isBlankQuestion),
    finish: () => (consentBoxes.some((box) => box.required && !box.checked) ? $("consents").closest("section") : $("primary")),
  });
  // 번호를 바꾸면 그 번호를 넣은 칸도 바꾼다.
  $("profile").onchange = () => fillPrefills(personOf().profile);

  $("form").onsubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    const person = personOf();
    const missing = missingOf(event, person);
    if (missing.length > 0) {
      return say(`이 사람의 정보를 먼저 저장해 주세요: ${missing.map((field) => LABELS[field] ?? field).join(", ")}`);
    }
    const { __phone: phone, __person: _, ...answers } = Object.fromEntries(
      [...new FormData($("form"))].map(([key, value]) => [key, value.trim()]),
    );
    // 고른 번호가 그 사람의 저장된 번호 중 하나일 때만 쓴다.
    const phones = [person.profile.phone, ...(person.profile.otherPhones ?? "").split(",")];
    const chosen = { ...person.profile, phone: phone && phones.includes(phone) ? phone : person.profile.phone };
    delete chosen.id;
    delete chosen.relation;
    delete chosen.agreedAt;
    const blank = event.auto.questions.find(({ id, optional }) => !optional && !answers[id]);
    if (blank) return say(`"${blank.label}"에 답해 주세요.`);
    // 준비된 답변을 1시간 넘게 두었다가 내면 다른 분께 갔을 수 있다. 그 칸은 비우고 직접 적게 한다.
    const lost = await settlePooled(event, personPart(person.key), answers);
    if (lost.length > 0) {
      for (const id of lost) {
        const input = $("questions").querySelector(`[name="${CSS.escape(id)}"]`);
        if (!input) continue;
        input.value = "";
        input.dataset.filled = "";
        input.parentElement.querySelector(".pooled-note")?.remove();
      }
      blankGuide?.update();
      return say("준비된 답변이 1시간이 지나 다른 분께 갔어요. 빈 칸을 직접 적어 주세요.");
    }
    // 권한 요청은 클릭 직후에만 할 수 있어 가장 먼저 한다.
    // 앱은 남은 자동 응모 횟수가 없으면 여기서 광고를 보여 준다. 그동안 다시 누르지 못하게 막는다.
    $("primary").disabled = true;
    const allowed = await Platform.allow(event).catch((error) => (say(error.message), null));
    if (!allowed) {
      $("primary").disabled = false;
      if (allowed === false) say("이벤트 페이지 접근을 허용해야 응모할 수 있어요.");
      return;
    }
    say("응모하고 있어요. 열린 이벤트 페이지를 확인해 주세요.");
    $("report")?.remove();
    try {
      const agreed = consentBoxes.map((box) => box.checked);
      if (await Platform.apply(event, collectValues(chosen, answers, agreed), person.key)) {
        submitted = [...submitted, person.key];
        showAdNotice(1);
        const next = people.find((item) => !submitted.includes(item.key) && missingOf(event, item).length === 0);
        if (next) {
          // 다른 사람으로도 응모할 수 있게 답과 동의를 비우고 다음 사람을 골라 둔다.
          $("form").reset();
          pick(next.key);
          say(
            `✅ 응모 완료! ${person.label}(으)로 응모했고 응모 완료 탭에 기록했어요. ${next.label}도 응모하려면 아래에서 답과 동의를 다시 채워 주세요.`,
            { done: true, top: true },
          );
        } else {
          $("form").hidden = true;
          say(`✅ 응모 완료! ${person.label}(으)로 응모했고 응모 완료 탭에 기록했어요.`, { done: true, top: true });
        }
      } else {
        say("접수되지 않았다면 이벤트 페이지에서 직접 확인해 주세요. 응모 완료로 기록하지 않았어요.", { top: true });
      }
    } catch (error) {
      console.error("[당첨각]", error);
      say(error.message, { top: true });
      offerReport({ eventIds: [event.id], messages: [error.message] });
    }
    $("primary").disabled = false;
  };
}

/**
 * 한 번에 응모(묶음)에 넣을 수 있는 이벤트인지. src/lib/bulk.ts의 canApplyInBulk와 같은 기준이다. 바꾸면 둘 다 바꾼다.
 * 채우고 멈추기만 뺀다. 사람이 답해야 하는 질문(needsInput)은 확인 화면에서 이벤트마다 직접 받는다.
 */
const PERSONAL_WORDS = /성별|연령|나이|출생|생년|거주|사는 지역|직업|학년|구독/;
const isPersonal = (question) => question.personal === true || PERSONAL_WORDS.test(question.label);
const canBulk = (auto) => Boolean(auto) && !auto.recipe.stopBeforeSubmit;

/**
 * 한 번에 응모할 때 사람이 직접 답해야 하는 필수 질문인지: 주관식(내 정보로 다 채울 수 있는 칸은 빼고)이나
 * 성별·연령대처럼 그 사람에 대한 질문. 나머지 보기 질문은 무작위로 고르고, 선택 질문은 비워 둔다.
 */
const needsInput = (question, values) =>
  !question.optional &&
  (isPersonal(question) || !(question.options?.length > 0)) &&
  !(question.prefill && prefillText(question.prefill, values));

/** 응모에 쓸 그 사람의 정보. 함께 응모할 사람의 구분용 항목은 뺀다. */
function profileOf(person) {
  const chosen = { ...person.profile };
  delete chosen.id;
  delete chosen.relation;
  delete chosen.agreedAt;
  return chosen;
}

/**
 * 앱 전용: 자동 응모할 수 있는 이벤트를 한 번에 응모한다.
 * 이벤트 목록, 보낼 내 정보, 무작위로 고른 답, 필수 동의를 한 화면에 모아 보여 주고, 한 번 동의하면 차례로 응모한다.
 * 선택 동의는 하지 않는다(선택 질문도 비워 둔다). 앱은 이벤트마다 Platform.allow를 불러, 남은 자동 응모 횟수가 없을 때만 광고를 보여 준다.
 */
async function startBulk() {
  const { events: loaded, profile, person: personId, submitted = [] } = await Platform.loadBulk();
  const { companions = [], ...mine } = profile ?? {};
  const me = profile && { key: "me", label: mine.name ? `나 (${mine.name})` : "나", profile: mine };
  const companion = companions.find((item) => item.id === personId);
  const person = personId === "me" || !companion ? me : { key: personId, label: `${companion.relation} (${companion.name})`, profile: companion };
  if (!person) throw new Error("내 정보에서 먼저 저장해 주세요.");
  const keyOf = (event) => (person === me ? event.id : `${event.id}:${person.key}`);
  // 사이트가 고른 목록을 한 번 더 확인한다: 마감, 정보 부족, 이미 제출, 묶음에 넣을 수 없는 이벤트는 뺀다.
  const events = loaded.filter((event) => canBulk(event.auto) && !isClosed(event) && missingOf(event, person).length === 0);
  if (events.length === 0) throw new Error("한 번에 응모할 수 있는 이벤트가 없어요. 이미 응모했거나 마감됐을 수 있어요.");
  // 전에 제출까지 했지만 접수를 확인하지 못한 이벤트. 사이트에는 미응모로 남아 있으니 조용히 빼지 말고,
  // 빼 둔 채로 보여 주고 '접수됐어요'(응모 완료로 옮기기)나 '다시 응모하기'를 고르게 한다.
  const pending = new Set(events.filter((event) => submitted.includes(keyOf(event))).map((event) => event.id));

  // 한 번에 응모할 때는 기본 번호로 낸다.
  const base = collectValues(profileOf(person), {});
  // 답변 모음이 있는 칸의 글. 받지 못한 칸은 직접 답할 칸으로 남는다.
  const claimed = await claimPooled(events.map((event) => ({ event, person: person === me ? "me" : person.key })));
  // 이벤트마다 사람이 답할 질문, 답변 모음 글로 채운 칸(pooled: 이벤트마다 쓸지 고르고 고쳐 쓸 수 있다),
  // 미리 정해 두는 답(무작위로 고른 보기, 내 정보로 채운 칸). 선택 질문은 비워 둔다.
  const plans = new Map(
    events.map((event) => {
      const mine = claimed[event.id] ?? {};
      const required = event.auto.questions.filter((question) => !question.optional);
      const pooled = required.filter((question) => isPooled(question) && mine[question.id]);
      const inputs = required.filter((question) => needsInput(question, base) && !pooled.includes(question));
      const preset = {
        ...randomAnswers(required.filter((question) => !inputs.includes(question))),
        ...Object.fromEntries(
          required
            .filter((question) => question.prefill && !inputs.includes(question))
            .map(({ id, prefill, maxLength }) => [id, prefillText(prefill, base).slice(0, maxLength || undefined)]),
        ),
      };
      const texts = Object.fromEntries(pooled.map(({ id, maxLength }) => [id, String(mine[id]).slice(0, maxLength || undefined)]));
      return [event.id, { inputs, pooled, texts, preset }];
    }),
  );
  const fields = [...new Set(events.flatMap((event) => event.fields))];
  const status = new Map();
  // 직접 답할 칸이 있는 이벤트는 '이번엔 빼기'로 뺄 수 있다.
  const excluded = new Set(pending);
  const included = () => events.filter((event) => !excluded.has(event.id));

  document.body.classList.add("bulk");
  $("host").textContent = `${person.label} 정보로 응모해요`;
  renderProfile(fields, { ...person, profile: { ...person.profile, otherPhones: "" } });

  // 이벤트마다 제목과 경품 한 줄. 직접 답할 칸이 있으면 그 아래에 칸을 펼쳐 둔다. 응모하는 동안 번호 자리에 결과(✅, ⚠️)가 뜬다.
  const marks = new Map();
  const items = events.map((event, index) => {
    const { inputs, pooled } = plans.get(event.id);
    const mark = element("span", { className: "bulk-mark", textContent: String(index + 1) });
    marks.set(event.id, mark);
    const row = element(
      "div",
      { className: "bulk-event" },
      mark,
      element("strong", { textContent: event.title }),
      element("small", { textContent: event.prize }),
    );
    const tasks = taskBox(event);
    const answersBox = pooled.length > 0 ? pooledBox(event) : null;
    if (inputs.length === 0 && !answersBox) return withPending(event, element("li", { className: "bulk-item" }, row, ...(tasks ? [tasks] : [])));
    const skip = element("button", { type: "button", className: "bulk-skip", textContent: excluded.has(event.id) ? "다시 넣기" : "이번엔 빼기" });
    const box =
      inputs.length > 0
        ? element(
            "div",
            { className: "bulk-inputs" },
            element("p", { className: "bulk-inputs-title", textContent: `✍️ 직접 답해 주세요 (${inputs.length}개)` }),
            ...inputs.map((question) => questionInput(event, question, profileAnswer(question, person.profile))),
            skip,
          )
        : null;
    // 직접 답할 칸이 없으면 '이번엔 빼기'는 답변 모음 상자에 둔다.
    if (!box) answersBox.append(skip);
    const item = element(
      "li",
      { className: `bulk-item${box ? " has-inputs" : ""}` },
      row,
      ...(tasks ? [tasks] : []),
      ...(answersBox ? [answersBox] : []),
      ...(box ? [box] : []),
    );
    skip.onclick = () => {
      const out = !excluded.has(event.id);
      if (out) excluded.add(event.id);
      else excluded.delete(event.id);
      item.classList.toggle("out", out);
      skip.textContent = out ? "다시 넣기" : "이번엔 빼기";
      if (!out) item.querySelector(".bulk-pending")?.remove();
      refresh();
    };
    return withPending(event, item);
  });

  /**
   * 답변 모음 글로 채운 칸. 이벤트마다 '준비된 답변으로 채우기'를 켜고 끌 수 있고, 켜 둔 채 고쳐 써도 된다.
   * 끄면 칸을 비워 직접 적게 하고(비우면 직접 답할 칸처럼 빈 칸 안내를 받는다), 다시 켜면 받은 글로 돌려놓는다.
   */
  function pooledBox(event) {
    const { pooled, texts } = plans.get(event.id);
    const toggle = element("input", { type: "checkbox", checked: true });
    const fields = pooled.map((question) => {
      const node = questionInput(event, question);
      node.querySelector("input, textarea").value = texts[question.id];
      return node;
    });
    const note = element("small", { className: "bulk-pooled-note", textContent: "1시간 맡아 둬요. 고쳐 써도 돼요." });
    toggle.onchange = () => {
      for (const [index, node] of fields.entries()) {
        const input = node.querySelector("input, textarea");
        input.value = toggle.checked ? texts[pooled[index].id] : "";
        node.classList.remove("todo");
      }
      note.textContent = toggle.checked ? "1시간 맡아 둬요. 고쳐 써도 돼요." : "직접 적어 주세요.";
      if (!toggle.checked) fields[0].querySelector("input, textarea").focus();
      guide?.update();
    };
    return element(
      "div",
      { className: "bulk-inputs bulk-pooled" },
      element("label", { className: "bulk-pooled-toggle" }, toggle, element("span", { textContent: "💬 준비된 답변으로 채우기" })),
      note,
      ...fields,
    );
  }

  /** 접수를 확인하지 못한 이벤트면 빼 둔 채로 안내와 '접수됐어요', '다시 응모하기'를 붙인다. */
  function withPending(event, item) {
    if (!pending.has(event.id)) return item;
    item.classList.add("out");
    const done = element("button", { type: "button", className: "pending-done", textContent: "접수됐어요" });
    const again = element("button", { type: "button", className: "pending-again", textContent: "다시 응모하기" });
    const box = element(
      "div",
      { className: "bulk-pending" },
      element("p", { textContent: "전에 제출까지 했는데 접수를 확인하지 못했어요. 이벤트 페이지에서 접수됐다면 '접수됐어요'를, 아니면 '다시 응모하기'를 눌러 주세요." }),
      element("div", { className: "pending-actions" }, done, again),
    );
    item.querySelector(".bulk-event").after(box);
    again.onclick = () => {
      excluded.delete(event.id);
      item.classList.remove("out");
      const skip = item.querySelector(".bulk-skip");
      if (skip) skip.textContent = "이번엔 빼기";
      box.remove();
      refresh();
    };
    done.onclick = async () => {
      done.disabled = again.disabled = true;
      try {
        await Platform.markAccepted(event, keyOf(event));
      } catch (error) {
        done.disabled = again.disabled = false;
        return say(error.message);
      }
      pending.delete(event.id);
      marks.get(event.id).textContent = "✅";
      item.querySelector(".bulk-inputs")?.remove();
      box.replaceChildren(element("p", { className: "pending-moved", textContent: "응모 완료 탭으로 옮겼어요." }));
    };
    return item;
  }
  /**
   * 이 이벤트들에서 직접 답할 보기 질문을 무작위로 고른다. 다시 누르면 새로 고른다.
   * 보기가 똑같은 질문들(예: 'SNS 3개 고르기')은 서로 다른 보기를 받는다(randomAnswers).
   */
  function pickBulkRandomly(list) {
    for (const event of list) {
      const questions = plans
        .get(event.id)
        .inputs.filter((question) => question.options?.length > 0 && !profileAnswer(question, person.profile) && !isFactQuestion(question));
      for (const [id, value] of Object.entries(randomAnswers(questions))) {
        const name = inputName(event, { id });
        const radio = [...document.getElementsByName(name)].find((input) => input.value === value);
        if (radio) radio.checked = true;
        $("questions").querySelector(`.question[data-name="${CSS.escape(name)}"]`)?.classList.remove("todo");
      }
    }
    const left = guide.move({ fromStart: true });
    say(
      left > 0
        ? `보기를 무작위로 골랐어요. 사는 곳·이용 경험처럼 직접 고를 질문과 적을 칸 ${left}개가 남아서 그리로 옮겼어요. 다시 누르면 보기를 새로 골라요.`
        : "보기를 무작위로 골랐어요. 확인하고 원하면 바꿔 주세요. 다시 누르면 새로 골라요.",
    );
  }

  /** 응모할 이벤트에서 아직 비어 있는 질문 칸들(화면 순서) */
  function bulkBlanks() {
    return included().flatMap((event) =>
      [...plans.get(event.id).inputs, ...plans.get(event.id).pooled]
        .map((question) => inputName(event, question))
        .filter((name) => {
          const inputs = [...document.getElementsByName(name)];
          return inputs.length > 0 && (inputs[0].type === "radio" ? !inputs.some((input) => input.checked) : !inputs[0].value.trim());
        })
        .map((name) => $("questions").querySelector(`.question[data-name="${CSS.escape(name)}"]`))
        .filter(Boolean),
    );
  }

  const inputCount = events.filter((event) => plans.get(event.id).inputs.length > 0).length;
  // 응모를 시작하면 '응모하는 이벤트', 끝나면 '응모 결과'로 바꾼다.
  const listHeading = element("h2", { textContent: "응모할 이벤트" });
  const choosing = events.filter((event) => plans.get(event.id).inputs.some((question) => question.options?.length > 0));
  $("questions").replaceChildren(
    listHeading,
    ...(inputCount > 0
      ? [element("p", { className: "hint bulk-note", textContent: `✍️ 표시한 ${inputCount}건은 직접 답할 칸이 있어요. 답을 적거나 '이번엔 빼기'를 눌러 주세요.` })]
      : []),
    // 보기를 골라야 하는 이벤트가 있으면 위에 버튼 하나만 두고, 누르면 모든 이벤트의 보기를 무작위로 고른다(뺀 이벤트는 빼고).
    ...(choosing.length > 0
      ? [element("button", { type: "button", className: "random", textContent: choosing.length > 1 ? "🎲 모든 이벤트의 보기 무작위로 고르기" : "🎲 보기 무작위로 고르기", onclick: () => pickBulkRandomly(choosing.filter((event) => !excluded.has(event.id))) })]
      : []),
    element("ol", { className: "bulk-list" }, ...items),
  );
  $("questions").hidden = false;
  // 답을 적으면 '직접 적어 주세요' 표시를 지운다.
  $("questions").oninput = ({ target }) => {
    if (target.value?.trim()) target.closest(".question")?.classList.remove("todo");
  };
  $("questions").onchange = ({ target }) => {
    if (target.type === "radio") target.closest(".question")?.classList.remove("todo");
  };

  const agree = element("input", { type: "checkbox", required: true });
  /** 뺀 이벤트를 반영해 제목, 동의, 버튼, 광고 안내를 다시 그린다. */
  function refresh() {
    const list = included();
    $("title").textContent = `미응모 ${list.length}건 자동 응모`;
    const required = list.flatMap((event) => event.auto.consents.filter((consent) => !consent.optional).map((consent) => ({ event, consent })));
    const skipped = list.reduce((count, event) => count + event.auto.consents.filter((consent) => consent.optional).length, 0);
    // 동의 내용은 이벤트별로 접어 둔다. 펼치면 전문을 볼 수 있다.
    const details = element(
      "details",
      { className: "bulk-consents" },
      element("summary", { textContent: `동의 내용 보기 (필수 ${required.length}개)` }),
      ...list
        .filter((event) => required.some((item) => item.event === event))
        .map((event) =>
          element(
            "div",
            { className: "bulk-consent" },
            element("strong", { textContent: event.title }),
            ...required
              .filter((item) => item.event === event)
              .map(({ consent }) => element("p", {}, element("b", { textContent: consent.label }), element("small", { textContent: consent.detail }))),
          ),
        ),
      ...(skipped > 0 ? [element("p", { className: "hint", textContent: `선택 동의 ${skipped}개는 하지 않고 응모해요.` })] : []),
    );
    $("consents").replaceChildren(
      element("label", { className: "consent all" }, agree, element("span", { textContent: `${list.length}건의 필수 동의에 모두 동의해요` })),
      details,
    );
    $("primary").textContent = list.length > 0 ? `동의하고 ${list.length}건 응모하기` : "응모할 이벤트를 넣어 주세요";
    $("primary").disabled = list.length === 0;
    showAdNotice(list.length);
    guide?.update();
  }
  let guide = null;
  refresh();
  guide = nextBlankGuide({ blanks: bulkBlanks, finish: () => (agree.checked ? $("primary") : $("consents")) });
  $("hint").hidden = true;
  $("form").hidden = false;

  /** 직접 답한 값. 빈 필수 칸이 있으면 그 칸들을 표시하고 첫 칸으로 옮긴 뒤 null */
  function readInputs() {
    const answers = new Map();
    const blanks = [];
    for (const event of included()) {
      const values = {};
      for (const question of [...plans.get(event.id).inputs, ...plans.get(event.id).pooled]) {
        const name = inputName(event, question);
        const value = question.options?.length > 0
          ? document.querySelector(`input[name="${CSS.escape(name)}"]:checked`)?.value ?? ""
          : document.querySelector(`[name="${CSS.escape(name)}"]`).value.trim();
        if (!value) blanks.push(name);
        values[question.id] = value;
      }
      answers.set(event.id, values);
    }
    for (const node of $("questions").querySelectorAll(".bulk-inputs .question")) {
      node.classList.toggle("todo", blanks.includes(node.dataset.name));
    }
    if (blanks.length === 0) return answers;
    const first = $("questions").querySelector(".bulk-inputs .question.todo");
    first.scrollIntoView({ behavior: "smooth", block: "center" });
    first.querySelector("input[type=text], textarea")?.focus({ preventScroll: true });
    say(`직접 답할 칸 ${blanks.length}개가 비어 있어요. 답을 적거나 그 이벤트를 '이번엔 빼기'로 빼 주세요.`);
    return null;
  }

  // 빈 칸과 동의는 브라우저 기본 말풍선 대신 화면 안내로 알린다(readInputs, 아래 동의 확인).
  $("form").noValidate = true;
  $("form").onsubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    const answers = readInputs();
    if (!answers) return;
    if (!agree.checked) {
      $("consents").scrollIntoView({ behavior: "smooth", block: "center" });
      return say("필수 동의에 체크해 주세요.");
    }
    say("");
    const list = included();
    $("primary").disabled = true;
    // 앱은 남은 자동 응모 횟수가 없을 때 광고를 보여 준다. 첫 이벤트에서 광고를 끝까지 보지 않으면 시작하지 않는다.
    const allowed = await Platform.allow(list[0]).catch((error) => (say(error.message), null));
    if (!allowed) {
      $("primary").disabled = false;
      return;
    }
    document.body.classList.add("running");
    listHeading.textContent = "응모하는 이벤트";
    // 응모를 시작하면 결과만 본다: 보낼 내 정보와 누구로 응모할지는 숨긴다(뺀 이벤트, 먼저 할 일은 apply.css에서 숨김).
    $("profile").closest("section").hidden = true;
    $("people").hidden = true;
    guide.update();
    $("consents").closest("section").hidden = true;
    $("primary").hidden = true;
    $("hint").hidden = true;
    // 광고 안내는 시작 전에만 필요하다.
    $("adNotice")?.remove();
    let accepted = 0;
    const problems = [];
    for (const [index, event] of list.entries()) {
      // 중간에 횟수를 다 쓰면 다음 이벤트 앞에서 광고가 다시 나온다. 끝까지 보지 않으면 남은 이벤트는 멈춘다.
      if (index > 0 && !(await Platform.allow(event).catch(() => false))) {
        problems.push("광고를 끝까지 보지 않아 멈췄어요. 목록에서 다시 '한 번에'를 누르면 남은 이벤트를 이어서 응모해요.");
        break;
      }
      say(`(${index + 1}/${list.length}) ${event.title} 응모하고 있어요.`, { top: true });
      // 필수 동의만 한 것으로 넘긴다. 선택 동의에 따라 넣는 칸(consent.)은 건너뛴다.
      const agreed = event.auto.consents.map((consent) => !consent.optional);
      try {
        const lost = await settlePooled(event, person === me ? "me" : person.key, answers.get(event.id));
        if (lost.length > 0) throw new Error("준비된 답변이 1시간이 지나 다른 분께 갔어요. 이벤트에서 직접 적어 다시 응모해 주세요.");
        const values = collectValues(profileOf(person), { ...plans.get(event.id).preset, ...answers.get(event.id) }, agreed);
        const ok = await Platform.apply(event, values, keyOf(event));
        status.set(event.id, ok ? "✅" : "⚠️");
        if (ok) accepted += 1;
        else problems.push(`${event.title}: 접수를 확인하지 못해 기록하지 않았어요.`);
      } catch (error) {
        console.error("[당첨각]", error);
        status.set(event.id, "⚠️");
        problems.push(`${event.title}: ${error.message}`);
        // 사용자가 이벤트 페이지를 닫아 멈췄으면 남은 이벤트도 응모하지 않는다.
        if (error.stopped) {
          marks.get(event.id).textContent = "⚠️";
          break;
        }
      }
      marks.get(event.id).textContent = status.get(event.id);
    }
    const left = list.length - status.size;
    $("title").textContent = `자동 응모 결과 (${list.length}건 중 ${accepted}건 응모)`;
    // 끝나면 이벤트 목록은 접어 두고, 눌러야 펼친다. 실패한 이벤트와 이유는 위 안내에 따로 나온다.
    const bulkList = $("questions").querySelector(".bulk-list");
    const failedCount = [...status.values()].filter((mark) => mark === "⚠️").length;
    const summary = `응모한 이벤트 ${status.size}건` + (failedCount > 0 ? ` (✅ ${status.size - failedCount} · ⚠️ ${failedCount})` : "");
    const toggle = element("button", { type: "button", className: "result-toggle", textContent: `${summary} 보기 ▾` });
    toggle.onclick = () => {
      bulkList.hidden = !bulkList.hidden;
      toggle.textContent = `${summary} ${bulkList.hidden ? "보기 ▾" : "접기 ▴"}`;
    };
    bulkList.hidden = true;
    listHeading.replaceWith(toggle);
    say(
      [
        `${accepted > 0 ? "✅ " : ""}${accepted}건 응모했고 응모 완료 탭에 기록했어요.`,
        left > 0 ? `남은 ${left}건은 응모하지 않았어요.` : "",
        ...problems,
      ]
        .filter(Boolean)
        .join("\n"),
      { done: accepted > 0 && problems.length === 0, top: true },
    );
    const failed = list.filter((event) => status.get(event.id) === "⚠️");
    if (failed.length > 0) offerReport({ eventIds: failed.map((event) => event.id), messages: problems });
  };
}

/** 한 번에 응모 화면의 입력 칸 이름. 이벤트마다 질문 id가 겹칠 수 있어 이벤트 id를 붙인다. */
const inputName = (event, question) => `${event.id}|${question.id}`;

/** 한 번에 응모 화면에서 사람이 답할 질문 하나: 보기가 있으면 고르기, 없으면 적는 칸 */
function questionInput(event, { label, hint, multiline, maxLength, options, ...question }, mine = null) {
  const name = inputName(event, question);
  let node;
  if (options?.length > 0) {
    // mine: 내 정보로 고른 보기(성별·연령대·거주 지역). 미리 골라 두고, 무작위 고르기는 이 질문을 건드리지 않는다.
    node = element(
      "fieldset",
      { className: "question" },
      element("legend", { textContent: label }),
      ...(mine ? [element("small", { className: "profile-note", textContent: "내 정보로 골랐어요" })] : []),
      element("small", { textContent: hint ?? "" }),
      ...options.map((option) =>
        element(
          "label",
          { className: "option" },
          element("input", { type: "radio", name, value: option, checked: option === mine }),
          element("span", { textContent: option }),
        ),
      ),
    );
    if (mine) node.dataset.profile = mine;
  } else {
    const input = element(multiline ? "textarea" : "input", { name });
    if (maxLength) input.maxLength = maxLength;
    if (multiline) input.rows = 4;
    else input.type = "text";
    node = element("label", { className: "question" }, label, element("small", { textContent: hint ?? "" }), input);
  }
  // 빈 칸 표시(readInputs)에 쓴다.
  node.dataset.name = name;
  return node;
}

$("back").onclick = () => Platform.goHome();
(eventId === BULK ? startBulk() : start()).catch((error) => {
  console.error("[당첨각]", error);
  $("title").textContent = "자동 응모를 할 수 없어요";
  say(error.message);
});
