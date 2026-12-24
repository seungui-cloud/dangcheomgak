/**
 * 자동 입력 엔진.
 * 확장 프로그램 API에 의존하지 않으므로, 나중에 앱의 WebView에도 그대로 주입할 수 있다.
 *
 * 원칙
 * - 보이지 않는 칸, 이미 값이 있는 칸, 읽기 전용 칸은 건드리지 않는다.
 * - 동의 체크, 캡차, 인증번호, 제출은 절대 대신하지 않는다.
 * - 확실하지 않으면 채우지 않고 "직접 확인"으로 알려준다.
 */
(() => {
  const LABELS = {
    name: "이름",
    phone: "전화번호",
    email: "이메일",
    birth: "생년월일",
    gender: "성별",
    zip: "우편번호",
    address: "주소",
    addressDetail: "상세주소",
    instagram: "인스타그램 아이디",
    youtube: "유튜브 채널명",
  };

  /** 본인 정보가 아니거나, 대신 입력하면 안 되는 칸 */
  const NEVER =
    /추천인|친구|지인|보호자|대리인|자녀|담당자|기관|업체|회사|상호|주민\s?(등록)?\s?번호|인증\s?번호|본인\s?인증|비밀\s?번호|카드|계좌|예금주|자동\s?입력\s?방지|보안\s?문자|검색|captcha|password/i;
  const NEVER_ATTR =
    /search|recommend|friend|captcha|otp|cert|passw|pwd|card|account|jumin|rrn|company/i;

  const TEXT_RULES = {
    name: /(?<!(이벤트|상품|제품|팀|파일|작품|단체|학교|매장|지점)\s?)(이름|성명|성함)|(응모자|신청자|참여자|참가자)\s?명(?!\s?수)|수령인|받는\s?(분|사람)|홍길동|\b(full\s?)?name\b/i,
    phone: /전화|휴대\s?폰|핸드폰|연락처|010[-\s]?[0-9x*]{4}|\b(phone|mobile)\b/i,
    email: /이\s?메일|메일\s?주소|e-?mail/i,
    birth: /생년\s?월일|생일|출생|\bbirth/i,
    gender: /성별/,
    zip: /우편\s?번호|\b(zip|postal)\b/i,
    addressDetail: /(상세|나머지)\s?주소/,
    address: /(?<!(상세|나머지|메일|홈페이지|사이트|인터넷|링크|블로그|게시물|url|ip)\s?)주소(?!\s?록)|배송지/i,
    /** 동이나 구까지만 묻는 칸. 전체 주소를 넣으면 과하게 알려 주게 되므로 채우지 않는다. */
    region: /거주지|거주\s?지역|사는\s?(곳|동네|지역)|읍면동/,
    instagram: /(인스타(그램)?|instagram)\s?(아이디|계정|id)/i,
    youtube: /(유튜브|youtube)\s?(채널\s?(명|이름)|닉네임|아이디|계정명|핸들|id)/i,
  };

  const ATTR_RULES = [
    ["email", /e-?mail/i],
    ["phone", /phone|mobile|cell|(^|[_-])(hp|tel)\d?($|[_-])/i],
    ["birth", /birth|bday/i],
    ["zip", /zip|post(al)?_?(code|no)/i],
    ["addressDetail", /addr(ess)?_?(2|detail|dtl)/i],
    ["address", /addr/i],
    ["name", /^((user|cust|customer|applicant|member|mb|wr)_?)?(name|nm)$/i],
  ];

  const AUTOCOMPLETE = {
    name: "name",
    tel: "phone",
    "tel-national": "phone",
    email: "email",
    bday: "birth",
    sex: "gender",
    "postal-code": "zip",
    "street-address": "address",
    "address-line1": "address",
    "address-line2": "addressDetail",
  };

  const NOISE =
    /^[\s()[\]*:：·\-~@/.]*((필수|선택)(\s?(입력|항목|사항))?|숫자만.*|.{0,4}없이.*|예[):].*|년|월|일)?[\s()[\]*:：·\-~@/.]*$/;

  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

  function isVisible(el) {
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    const view = el.ownerDocument.defaultView;
    return (
      rect.width > 4 &&
      rect.height > 4 &&
      rect.right + view.scrollX > 0 &&
      rect.bottom + view.scrollY > 0
    );
  }

  /** 글자에서 항목을 찾는다. 결과: 항목 이름 | "never" | "mixed" | null */
  function matchText(text) {
    if (!text) return null;
    if (NEVER.test(text)) return "never";
    const hits = Object.keys(TEXT_RULES).filter((key) => TEXT_RULES[key].test(text));
    if (hits.length === 0) return null;
    return hits.length === 1 ? hits[0] : "mixed";
  }

  function labelText(el) {
    const doc = el.ownerDocument;
    const root = el.getRootNode();
    const byId = (id) => (root.getElementById ? root.getElementById(id) : doc.getElementById(id));
    const labelled = (el.getAttribute("aria-labelledby") || "")
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => byId(id)?.textContent);
    const labels = [...(el.labels || [])].map((label) => ownText(label));
    return clean([...labelled, el.getAttribute("aria-label"), ...labels].filter(Boolean).join(" "));
  }

  /** select 옵션처럼 안내 문구가 아닌 글자를 뺀 텍스트 */
  function ownText(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll("select, textarea, script, style, button").forEach((n) => n.remove());
    return copy.textContent;
  }

  /** 라벨이 연결되지 않은 폼을 위해, 칸 바로 앞에 나오는 안내 문구를 찾는다. */
  function precedingText(el) {
    const doc = el.ownerDocument;
    const boundary = el.closest("form, [role=listitem], table, fieldset") || doc.body;
    const walker = doc.createTreeWalker(boundary, 4 /* SHOW_TEXT */);
    walker.currentNode = el;
    for (let i = 0; i < 40; i += 1) {
      const node = walker.previousNode();
      if (!node) return "";
      if (node.parentElement?.closest("select, textarea, script, style, button")) continue;
      const text = clean(node.textContent);
      if (!NOISE.test(text)) return text.length <= 80 ? text : "";
    }
    return "";
  }

  function classify(el) {
    if (["password", "file", "search"].includes(el.type)) return null;
    const attrs = [el.name, el.id].filter(Boolean);
    if (attrs.some((attr) => NEVER_ATTR.test(attr))) return null;

    const tokens = (el.getAttribute("autocomplete") || "").toLowerCase().split(/\s+/);
    if (tokens.includes("one-time-code")) return null;
    const auto = tokens.map((token) => AUTOCOMPLETE[token]).find(Boolean);

    const label = labelText(el);
    const placeholder = clean(el.getAttribute("placeholder") || el.title);
    const before = label ? "" : precedingText(el);

    const texts = [label, placeholder, before].map(matchText);
    if (texts.includes("never")) return null;
    if (auto) return { key: auto, text: label || before };

    const byText = texts.find(Boolean);
    if (byText) return { key: byText, text: label || before || placeholder };

    // 다른 질문이 적혀 있는데 속성 이름만 비슷한 경우는 채우지 않는다.
    if (label || before) return null;
    for (const [key, rule] of ATTR_RULES) {
      if (attrs.some((attr) => rule.test(attr))) return { key, text: "" };
    }
    return null;
  }

  const digits = (value) => (value || "").replace(/\D/g, "");

  function phoneParts(phone) {
    const d = digits(phone);
    return [d.slice(0, 3), d.slice(3, -4), d.slice(-4)];
  }

  function phoneValue(el, phone) {
    const parts = phoneParts(phone);
    const wantsDash = /\d-\d|[0x*]-[0x*]/i.test(el.placeholder || "");
    const fits = !(el.maxLength > 0 && el.maxLength < 13);
    return wantsDash && fits && el.type !== "number" ? parts.join("-") : parts.join("");
  }

  function birthValue(el, birth) {
    const [y, m, d] = birth.split("-");
    if (el.type === "date") return birth;
    const hint = el.placeholder || "";
    if (el.maxLength === 6 || /^(yymmdd|\d{6})$/i.test(hint)) return y.slice(2) + m + d;
    const separator = hint.match(/[\dymd]([-./])[\dymd]/i)?.[1] || "";
    return [y, m, d].join(separator);
  }

  /** 같은 항목이 여러 칸으로 나뉜 경우(010 / 1234 / 5678 등)까지 고려해 칸별 값을 정한다. */
  function valuesFor(key, els, profile, hasDetailField) {
    const raw = profile[key];
    if (!raw) return [];
    const n = els.length;
    const isShort = (el) => el.tagName === "SELECT" || (el.maxLength > 0 && el.maxLength <= 4);

    if (key === "phone") {
      const parts = phoneParts(raw);
      if (n === 3 && els.some(isShort)) return parts;
      if (n === 2 && isShort(els[0])) return [parts[0], parts[1] + parts[2]];
      return els.map((el) => phoneValue(el, raw));
    }
    if (key === "birth") {
      if (n === 3) return raw.split("-");
      return els.map((el) => birthValue(el, raw));
    }
    if (key === "email") {
      const isWhole = n === 1 || els.every((el) => el.type === "email");
      return isWhole ? els.map(() => raw) : raw.split("@");
    }
    if (key === "address" && !hasDetailField) {
      return [clean(`${raw} ${profile.addressDetail || ""}`)];
    }
    if (key === "instagram") return [raw.replace(/^@/, "")];
    return [raw];
  }

  function optionFor(select, value) {
    const numeric = /^\d+$/.test(value);
    return [...select.options].find((option) => {
      const candidates = [option.value, clean(option.textContent)];
      return candidates.some((candidate) =>
        numeric
          ? /^\d+\s?[년월일]?$/.test(candidate) && Number(digits(candidate)) === Number(value)
          : candidate === value,
      );
    });
  }

  function setValue(el, value) {
    const view = el.ownerDocument.defaultView;
    const proto = {
      SELECT: view.HTMLSelectElement,
      TEXTAREA: view.HTMLTextAreaElement,
    }[el.tagName] || view.HTMLInputElement;
    Object.getOwnPropertyDescriptor(proto.prototype, "value").set.call(el, value);
    for (const type of ["input", "change"]) {
      el.dispatchEvent(new view.Event(type, { bubbles: true }));
    }
    el.dispatchEvent(new view.FocusEvent("blur"));
  }

  function mark(el) {
    el.style.setProperty("outline", "2px solid #e5432d", "important");
    el.style.setProperty("outline-offset", "1px", "important");
  }

  function genderTask(doc, gender) {
    if (!gender) return null;
    const groups = new Map();
    for (const radio of doc.querySelectorAll("input[type=radio]")) {
      if (!radio.name || radio.disabled) continue;
      groups.set(radio.name, [...(groups.get(radio.name) || []), radio]);
    }
    for (const radios of groups.values()) {
      const texts = radios.map((r) => clean([...(r.labels || [])].map((l) => l.textContent).join(" ")));
      const male = texts.findIndex((t) => /^(남|남성|남자)$/.test(t));
      const female = texts.findIndex((t) => /^(여|여성|여자)$/.test(t));
      if (male < 0 || female < 0 || radios.some((r) => r.checked)) continue;
      const target = radios[gender === "male" ? male : female];
      if (!isVisible(target) && ![...target.labels].some(isVisible)) continue;
      return { key: "gender", el: target, apply: () => target.click() };
    }
    return null;
  }

  function plan(doc, profile) {
    const tasks = [];
    const manual = new Set();
    const groups = {};

    for (const el of doc.querySelectorAll("input, select, textarea")) {
      if (["hidden", "checkbox", "radio", "submit", "button", "image", "reset"].includes(el.type)) continue;
      if (el.disabled || !isVisible(el)) continue;
      const found = classify(el);
      if (!found || found.key === "gender") continue;
      if (found.key === "region") {
        manual.add("거주지: 공고에서 묻는 범위까지만 직접 적어 주세요");
        continue;
      }
      if (found.key === "mixed") {
        manual.add(`여러 정보를 함께 묻는 칸: ${found.text.slice(0, 40)}`);
        continue;
      }
      if (el.tagName === "TEXTAREA" && !found.key.startsWith("address")) continue;
      (groups[found.key] ||= []).push(el);
    }

    for (const [key, els] of Object.entries(groups)) {
      if (!profile[key]) {
        manual.add(`${LABELS[key]}: 내 정보에 저장된 값이 없어요`);
        continue;
      }
      const values = valuesFor(key, els, profile, "addressDetail" in groups);
      els.forEach((el, index) => {
        const value = values[index];
        if (!value) return;
        if (el.readOnly) {
          manual.add(`${LABELS[key]}: 페이지의 찾기 버튼을 이용해 주세요`);
          return;
        }
        if (el.tagName === "SELECT") {
          const option = optionFor(el, value);
          if (option) {
            if (!option.selected) tasks.push({ key, el, apply: () => setValue(el, option.value) });
          } else {
            manual.add(`${LABELS[key]}: 목록에서 직접 선택해 주세요`);
          }
          return;
        }
        if (el.value) return;
        if (el.maxLength > 0 && value.length > el.maxLength) {
          manual.add(`${LABELS[key]}: 글자 수 제한 때문에 직접 입력해 주세요`);
          return;
        }
        tasks.push({ key, el, apply: () => setValue(el, value) });
      });
    }

    const gender = genderTask(doc, profile.gender);
    if (gender) tasks.push(gender);

    const agrees = [...doc.querySelectorAll("input[type=checkbox], input[type=radio]")].some((box) =>
      /동의/.test(clean([...(box.labels || [])].map((l) => l.textContent).join(" ")) || precedingText(box)),
    );
    if (agrees) manual.add("개인정보 동의: 내용을 읽고 직접 선택해 주세요");
    if (doc.querySelector("iframe[src*=captcha], [class*=captcha], [id*=captcha], img[src*=captcha]")) {
      manual.add("자동 입력 방지 문자");
    }
    return { tasks, manual: [...manual] };
  }

  const summarize = ({ tasks, manual }) => {
    const keys = [...new Set(tasks.map((task) => task.key))];
    return { keys, fields: keys.map((key) => LABELS[key]), manual };
  };

  globalThis.DangcheomgakAutofill = {
    /** 무엇을 채울지만 알려준다. 페이지는 바뀌지 않는다. */
    scan: (profile, doc = document) => summarize(plan(doc, profile)),
    fill: (profile, doc = document) => {
      const result = plan(doc, profile);
      for (const task of result.tasks) {
        task.apply();
        mark(task.el);
      }
      return summarize(result);
    },
  };
})();
