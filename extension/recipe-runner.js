/**
 * 자동 응모 실행기. 이벤트별 설명서(recipe)대로 폼을 채운다.
 * 설명서를 만들 때와 폼이 조금이라도 다르면 아무것도 제출하지 않고 멈춘다.
 *
 * 응모가 여러 화면에 걸친 폼(구글 폼의 섹션, 퀴즈 다음 개인정보 화면)은 recipe.pages에 앞 화면들을 적는다.
 * 부르는 쪽은 which()로 지금 보이는 화면을 알아내고, fill()로 채운 뒤
 * 앞 화면이면 next(), 마지막 화면(recipe 자신)이면 submit()을 부른다.
 *
 * recipe.stopBeforeSubmit(채우고 멈추기)이면 아는 칸만 채우고 제출은 사용자에게 맡긴다.
 * 이때는 모르는 질문이나 찾지 못한 질문이 있어도 멈추지 않는다. 사용자가 보고 직접 채운다.
 */
(() => {
  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();
  const IGNORED_TYPES = ["hidden", "submit", "button", "reset", "image"];
  const CONTROLS = "input, select, textarea, [role=radio], [role=checkbox], [role=listbox]";
  const CHOICES = "[role=radio], [role=checkbox], input[type=radio], input[type=checkbox]";
  /** 목록에서 고르는 칸의 선택지. 네이버 폼 드롭다운은 닫혀 있어도 선택지를 그려 두고, 숨은 선택지를 눌러도 골라진다. */
  const OPTIONS = "[role=listbox] [role=option]";
  /** 네이버 폼 별점 칸 */
  const STAR = "input[class*=star_input]";
  /** 질문 하나를 담는 묶음: 네이버 폼은 role=group, 구글 폼은 role=listitem */
  const QUESTIONS = "[role=group], [role=listitem], fieldset";

  const screens = (recipe) => [...(recipe.pages ?? []), recipe];
  /** 제출을 거절했다는 안내 문구. 네이버 폼은 너무 빨리 내면 '설문 상태가 변경되어 답변 제출에 실패하였습니다'를 띄운다. */
  const REJECTED = ["제출에 실패하였습니다", "설문 상태가 변경되어"];
  /**
   * 다시 내면 받아 주는 거절. 네이버 폼은 서버가 INVALID_PARAM으로 답하면 이 문구의 알림 창을 띄우고,
   * '확인'을 누르면 설문을 새로 불러온다(답은 남는다). 그 뒤 잠시 기다려 다시 내면 접수된다.
   * '설문의 상태가 변경되어 응답 제출에 실패하였습니다'(그 밖의 거절)는 다시 낼 수 없는 화면이라 넣지 않는다.
   */
  const RETRIABLE = ["다시 확인 후 제출해주세요", "설문 상태가 변경되어 답변 제출에 실패"];

  const needsLogin = () => clean(document.body.textContent).includes("로그인해야 합니다");
  // 구글 폼 표 문항은 보기 글자(data-value)가 빈, 늘 잠긴 자리표시 칸을 함께 그린다. 답하는 칸이 아니라서 잠김으로 보지 않는다.
  const placeholder = (el) => el.dataset.value === "";
  const lockedControl = (form) =>
    [...form.querySelectorAll(CONTROLS)].find(
      (el) =>
        !IGNORED_TYPES.includes(el.type) && shown(el) && !placeholder(el) && (el.disabled || el.getAttribute("aria-disabled") === "true"),
    );

  /**
   * 구글 폼은 선택지를 잠근 채로 그린 뒤, 스크립트를 다 불러오면 푼다. 처음 여는 기기(새 로그인 공간)에서는 몇 초 걸린다.
   * 그동안은 아직 화면이 준비되지 않은 것으로 본다. 8초가 지나도 잠겨 있으면 정말 잠긴 칸이니 채우기에서 알린다.
   * 기다리기 시작한 때는 window에 둔다. 앱은 부를 때마다 globalThis를 새 빈 객체로 가려서, 거기 두면 매번 처음부터 다시 기다린다
   * (네이버 폼의 '주소 검색 전에는 잠긴 상세주소 칸'처럼 늘 잠긴 칸이 있는 폼은 앱에서 영영 시작하지 못했다).
   */
  function stillLoading(screen) {
    const form = document.querySelector(screen.form);
    if (!form || !lockedControl(form) || needsLogin()) {
      delete window.__dangcheomgakLockedSince;
      return false;
    }
    window.__dangcheomgakLockedSince ??= Date.now();
    return Date.now() - window.__dangcheomgakLockedSince < 8000;
  }

  /** 화면이 설명서의 문구를 모두 담고 있는지 */
  function matches(screen) {
    const form = document.querySelector(screen.form);
    if (!form) return false;
    return screen.expect.every(({ selector, text }) =>
      [...document.querySelectorAll(selector)].some((el) => clean(el.textContent).includes(text)),
    );
  }

  const isControl = (el) => el.matches("input, select, textarea");

  /**
   * 화면에 보이는 칸인지. 네이버 폼은 여러 화면의 칸을 처음부터 모두 그려 두고 지금 화면만 보여 준다.
   * 모양을 label로 그리고 체크 칸 자체는 숨기는 폼이 있어, 연결된 label이 보여도 보이는 것으로 본다.
   */
  const shown = (el) =>
    el.getClientRects().length > 0 || [...(el.labels ?? [])].some((label) => label.getClientRects().length > 0);

  /** 제목에 그 글자가 든 질문 묶음. 묶음 안에 묶음이 있으면 가장 안쪽 것이고, 하나가 아니면 null */
  function findQuestion(form, title) {
    const found = [...form.querySelectorAll(QUESTIONS)].filter((el) => shown(el) && clean(el.textContent).includes(title));
    const innermost = found.filter((el) => !found.some((other) => other !== el && el.contains(other)));
    return innermost.length === 1 ? innermost[0] : null;
  }

  /** selector에 맞는 것 중 text가 든 것 하나. 없거나 여럿이면 null */
  function findByText(form, selector, text) {
    const found = [...form.querySelectorAll(selector)].filter((el) => shown(el) && clean(el.textContent).includes(text));
    return found.length === 1 ? found[0] : null;
  }

  const fieldElement = (form, field) =>
    field.question !== undefined ? findQuestion(form, field.question) : form.querySelector(field.selector);
  const checkElement = (form, check) =>
    check.text !== undefined ? findByText(form, check.selector, check.text) : form.querySelector(check.selector);

  function findProblem(form, screen, lenient) {
    const listed = [
      ...screen.fields.map((field) => fieldElement(form, field)),
      ...screen.checks.map((check) => checkElement(form, check)),
    ];
    // 채우고 멈추기에서는 사용자가 나머지를 보고 채우므로, 찾지 못한 칸이나 모르는 질문이 있어도 된다.
    if (lenient) return null;
    if (listed.includes(null)) return "입력할 칸이 바뀌었어요.";
    // 같은 이름의 라디오 버튼(예: O와 X)은 하나만 적어 두어도 아는 질문으로 본다.
    const names = new Set(listed.map((el) => el.name).filter(Boolean));
    const known = (el) =>
      listed.some((item) => item === el || item.contains(el)) || (el.name && names.has(el.name));
    // 다른 화면에 숨어 있는 칸은 그 화면에서 따로 확인한다.
    const unknown = [...form.querySelectorAll(CONTROLS)].find(
      (el) => !IGNORED_TYPES.includes(el.type) && shown(el) && !placeholder(el) && !known(el),
    );
    if (unknown) return "처음 보는 질문이 생겼어요.";
    // 구글 폼은 로그인해야 하는 폼이면 칸을 잠가 둔다. 잠긴 칸은 값을 넣어도 보내지지 않는다.
    if (needsLogin()) return "로그인이 필요한 폼이에요.";
    if (lockedControl(form)) return "입력할 수 없게 잠긴 칸이 있어요.";
    if (form.querySelector("[class*=captcha i], [id*=captcha i], [src*=captcha i]")) {
      return "자동 입력 방지 문자가 있어요.";
    }
    return null;
  }

  function setValue(el, value) {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
    Object.getOwnPropertyDescriptor(proto.prototype, "value").set.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  // 글자 없이 value 속성에만 보기를 담는 선택 단추도 있다(왈라 설문: <button role=radio value="남성"><svg/></button>).
  const choiceText = (el) =>
    clean(el.dataset.value ?? el.getAttribute("aria-label") ?? (isControl(el) ? el.labels?.[0]?.textContent : el.textContent)) ||
    clean(isControl(el) ? "" : el.getAttribute("value"));
  const isChecked = (el) => (isControl(el) ? el.checked : el.getAttribute("aria-checked") === "true");

  /** 선택지를 누른다. 네이버 폼 별점은 click이 아니라 손을 뗄 때(mouseup) 고르므로 그 이벤트를 보낸다. */
  function choose(choice) {
    if (choice.matches(STAR)) choice.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true, view: window }));
    else choice.click();
  }

  /**
   * 표 문항(행마다 같은 보기 중 하나를 고르는 질문)의 행 목록. 행마다 [{ el, text }] 보기 칸이고, 표가 아니면 null.
   * 구글 폼은 행마다 radiogroup이고 보기에 data-value가 있다.
   * 네이버 폼은 role=table이고, 칸에 글자가 없어 같은 순서의 열 머리글(columnheader)로 보기를 안다.
   */
  function gridRows(el) {
    const groups = [...el.querySelectorAll("[role=radiogroup]")];
    if (groups.length > 1) {
      return groups.map((group) => [...group.querySelectorAll(CHOICES)].map((item) => ({ el: item, text: choiceText(item) })));
    }
    const table = el.querySelector("[role=table]");
    if (!table) return null;
    const headers = [...table.querySelectorAll("[role=columnheader]")].map((header) => clean(header.textContent));
    const rows = [...table.querySelectorAll("[role=row]")].filter((row) => row.querySelector("[role=rowheader]"));
    return rows.map((row) =>
      [...row.querySelectorAll("[role=cell]")]
        .map((cell, index) => ({ el: cell.querySelector(CHOICES), text: headers[index] }))
        .filter((cell) => cell.el),
    );
  }

  /** 표 문항이면 모든 행에서 text 보기를 고른다. 표가 아니면 undefined, 문제가 있으면 이유. */
  function fillGrid(el, text) {
    const rows = gridRows(el);
    if (!rows || rows.length === 0) return undefined;
    const cells = rows.map((row) => row.find((cell) => cell.text === text));
    if (cells.includes(undefined)) return "선택지가 바뀌었어요.";
    // 구글 폼은 누른 뒤 조금 있다가 선택 표시를 바꾼다. 골라졌는지는 버튼을 누르기 전에 확인한다(unchecked).
    for (const cell of cells) if (!isChecked(cell.el)) choose(cell.el);
    return null;
  }

  /** 질문 하나를 채운다. 문제가 있으면 이유를 돌려준다. */
  function fillField(el, text) {
    // 표 문항은 모든 행에서 같은 보기를 고른다.
    const grid = isControl(el) ? undefined : fillGrid(el, text);
    if (grid !== undefined) return grid;
    // 구글 폼처럼 질문 묶음을 가리키면, 그 안의 선택지나 입력칸을 쓴다.
    const choices = isControl(el) ? [] : [...el.querySelectorAll(CHOICES)];
    if (choices.length > 0) {
      const choice = choices.find((item) => choiceText(item) === text);
      if (!choice) return "선택지가 바뀌었어요.";
      // 구글 폼은 누른 뒤 조금 있다가 선택 표시를 바꾼다. 골라졌는지는 버튼을 누르기 전에 확인한다(unchecked).
      if (!isChecked(choice)) choose(choice);
      return null;
    }
    // 목록에서 고르는 칸: 맞는 선택지를 누른다. 골라졌는지(aria-selected)는 화면이 바뀐 뒤 버튼을 누르기 전에 확인한다(unchecked).
    const options = isControl(el) ? [] : [...el.querySelectorAll(OPTIONS)];
    if (options.length > 0) {
      const option = options.find((item) => choiceText(item) === text);
      if (!option) return "선택지가 바뀌었어요.";
      if (option.getAttribute("aria-selected") !== "true") option.click();
      return null;
    }
    const input = isControl(el) ? el : el.querySelector("input:not([type=hidden]), textarea");
    if (!input) return "입력할 칸이 바뀌었어요.";
    if (input.maxLength > 0 && text.length > input.maxLength) return "입력한 내용이 폼과 맞지 않아요.";
    setValue(input, text);
    // 전화번호처럼 페이지가 하이픈을 넣어 고치는 칸은 숫자만 같으면 된다.
    const accepted = input.value === text || (/^\d+$/.test(text) && input.value.replace(/\D/g, "") === text);
    return accepted ? null : "폼이 입력한 내용을 받아들이지 않았어요.";
  }

  /**
   * 값 이름을 넣을 글자로 바꾼다. text:는 그대로, consent.<번호>:<글자>는 그 동의에 체크했을 때만 글자를 넣는다.
   * 체크하지 않은 동의는 빈 글자라서, 그 칸은 선택 질문처럼 건너뛴다.
   */
  function textOf(value, values) {
    if (value.startsWith("text:")) return value.slice(5);
    const consent = /^consent\.(\d+):([\s\S]+)$/.exec(value);
    if (consent) return values[`consent.${consent[1]}`] ? consent[2] : "";
    return values[value] ?? "";
  }
  const isConsentValue = (value) => value.startsWith("consent.");

  /** 고르라고 한 선택지 중 아직 선택되지 않은 것이 있으면 이유를 돌려준다. */
  function unchecked(screen, values) {
    const form = document.querySelector(screen.form);
    for (const field of screen.fields) {
      const el = form && fieldElement(form, field);
      const text = textOf(field.value, values);
      if (!el || !text || isControl(el)) continue;
      const rows = gridRows(el);
      if (rows?.length > 0) {
        if (rows.some((row) => !row.some((cell) => cell.text === text && isChecked(cell.el)))) return "선택지를 고르지 못했어요.";
        continue;
      }
      const choice = [...el.querySelectorAll(CHOICES)].find((item) => choiceText(item) === text);
      if (choice && !isChecked(choice)) return "선택지를 고르지 못했어요.";
      const option = [...el.querySelectorAll(OPTIONS)].find((item) => choiceText(item) === text);
      if (option && option.getAttribute("aria-selected") !== "true") return "목록에서 고르지 못했어요.";
    }
    return null;
  }

  /** 화면 하나를 채운다. 문제가 없으면 null, 있으면 이유를 돌려준다. */
  function fillScreen(screen, values, lenient) {
    const form = document.querySelector(screen.form);
    if (!form || !matches(screen)) return "응모 폼을 찾지 못했어요. 마감됐거나 페이지가 바뀌었을 수 있어요.";
    const problem = findProblem(form, screen, lenient);
    if (problem) return problem;

    for (const field of screen.fields) {
      const text = textOf(field.value, values);
      if (!text) {
        if (field.optional || isConsentValue(field.value)) continue;
        return "입력한 내용이 폼과 맞지 않아요.";
      }
      const el = fieldElement(form, field);
      // 채우고 멈추기에서 찾지 못한 질문은 사용자가 채운다.
      if (!el && lenient) continue;
      const fieldProblem = fillField(el, text);
      if (fieldProblem) return fieldProblem;
    }
    for (const check of screen.checks) {
      const found = checkElement(form, check);
      if (!found && lenient) continue;
      // 글자로 찾은 label이면 그 label이 가리키는 체크 칸을 본다.
      const el = found.control ?? found;
      const checked = () => isChecked(el);
      if (!checked()) found.click();
      if (!checked()) return "동의 항목을 선택하지 못했어요.";
    }
    return null;
  }

  /**
   * 버튼을 페이지의 알림창에 막히지 않도록 다음 차례에 누른다.
   * button은 선택자, 또는 구글 폼처럼 버튼 모양이 같을 때 {selector, text}로 글자까지 맞춘다.
   */
  function press(screen, button) {
    const { selector, text } = typeof button === "string" ? { selector: button } : button;
    const form = document.querySelector(screen.form);
    const el = [...(form?.querySelectorAll(selector) ?? [])].find((item) => !text || clean(item.textContent) === text);
    if (!el) return false;
    setTimeout(() => el.click(), 0);
    return true;
  }

  globalThis.DangcheomgakRecipe = {
    /** 지금 보이는 화면의 번호. 앞 화면은 0부터, 마지막 화면은 pages의 개수. 모르는 화면이면 -1 */
    which(recipe) {
      const screen = screens(recipe).findIndex(matches);
      const ready = screen >= 0 && !stillLoading(screens(recipe)[screen]);
      return { screen: ready ? screen : -1, last: screens(recipe).length - 1 };
    },
    /** 페이지 이동 없이 접수 안내를 보여 주는 폼에서, 안내가 화면에 보이는지 확인한다. */
    isDone(recipe, values = {}) {
      const el = recipe.done && document.querySelector(recipe.done.selector);
      // fromValue면 text는 값 이름이다(예: answer.comment). 댓글 이벤트처럼 접수 안내 없이 내가 쓴 글이 목록에 나타나는 폼에 쓴다.
      const expected = recipe.done?.fromValue ? clean(textOf(recipe.done.text, values)) : recipe.done?.text;
      const done = Boolean(el && expected && el.getClientRects().length > 0 && clean(el.textContent).includes(expected));
      // 거절 안내가 화면에 보이면(숨은 글자는 innerText에 없다) 더 기다리지 않는다.
      const visible = clean(document.body?.innerText);
      const rejected = !done && REJECTED.some((text) => visible.includes(text));
      // 어느 거절인지 제보에 남길 수 있게 그 문구가 든 줄을 돌려준다.
      const line = rejected
        ? (document.body.innerText.split("\n").map(clean).find((text) => REJECTED.some((word) => text.includes(word))) ?? "")
        : "";
      return { done, rejected, rejectedText: line.slice(0, 120), retriable: rejected && RETRIABLE.some((text) => visible.includes(text)) };
    },
    /** 다시 낼 수 있는 거절 알림 창의 '확인'을 누른다. 네이버 폼은 이때 설문을 새로 불러온다. */
    dismissRejected() {
      // 문구는 <br>로 나뉘어 있을 수 있어 글자 조각(text node)으로 찾는다.
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let message = null;
      for (let node = walker.nextNode(); node && !message; node = walker.nextNode()) {
        const text = clean(node.textContent);
        if (["설문 상태가 변경되어", "다시 확인 후 제출"].some((word) => text.includes(word)) && node.parentElement?.getClientRects().length > 0) {
          message = node.parentElement;
        }
      }
      // 문구에서 위로 올라가며 '확인' 버튼이 든 가장 가까운 창을 찾는다.
      for (let box = message?.parentElement; box && box !== document.body; box = box.parentElement) {
        const button = [...box.querySelectorAll("button, [role=button]")].find((el) => clean(el.textContent) === "확인" && el.getClientRects().length > 0);
        if (button) {
          setTimeout(() => button.click(), 0);
          return { dismissed: true };
        }
      }
      return { dismissed: false };
    },
    /**
     * 화면을 채운다. screen을 빼면 마지막 화면이다.
     * 실행 중 오류가 나면 결과 자체가 없으므로, 부르는 쪽은 filled가 true일 때만 다음으로 넘어가야 한다.
     */
    fill(recipe, values, screen = screens(recipe).length - 1) {
      const target = screens(recipe)[screen];
      const problem = target ? fillScreen(target, values, recipe.stopBeforeSubmit === true) : "응모 화면을 알아보지 못했어요.";
      return { filled: problem === null, problem };
    },
    /**
     * 고르라고 한 선택지가 모두 선택 표시됐는지만 본다(누르지 않는다). 문제가 없으면 problem이 null.
     * 구글 폼은 누른 뒤 한참 있다가 표시를 바꿀 때가 있어(휴대폰이 바쁘면 0.5초보다 오래), 앱이 표시될 때까지 몇 번 묻는다.
     */
    chosen(recipe, screen, values = {}) {
      const target = screens(recipe)[screen];
      return { problem: target ? unchecked(target, values) : null };
    },
    /** 앞 화면의 '다음' 버튼을 누른다. fill과 같은 값을 넘겨, 고른 답이 그대로인지 먼저 확인한다. */
    next(recipe, screen, values = {}) {
      const target = (recipe.pages ?? [])[screen];
      if (!target) return { pressed: false, problem: "응모 화면을 알아보지 못했어요." };
      const problem = unchecked(target, values);
      if (problem) return { pressed: false, problem };
      return { pressed: press(target, target.next), problem: "다음 버튼을 찾지 못했어요." };
    },
    submit(recipe, values = {}) {
      if (recipe.stopBeforeSubmit) return { pressed: false, problem: "직접 제출하는 폼이에요." };
      // 폼이 이미 내려갔으면(제출 처리 중이거나 접수 화면으로 바뀜, 예: 기다리는 동안 사용자가 페이지의 '제출'을 누름) 누르지 않고 알린다.
      // '버튼을 못 찾아 제출하지 않았다'가 아니라 이미 냈을 수 있다는 뜻이라, 부르는 쪽은 접수 안내를 확인한다.
      if (recipe.form && !document.querySelector(recipe.form)) {
        return { pressed: false, formGone: true, problem: "폼이 이미 제출됐거나 접수 화면으로 바뀌었어요." };
      }
      const problem = unchecked(recipe, values);
      if (problem) return { pressed: false, problem };
      return { pressed: press(recipe, recipe.submit), problem: "제출 버튼을 찾지 못했어요." };
    },
  };
})();
