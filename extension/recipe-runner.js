/**
 * 자동 응모 실행기. 이벤트별 설명서(recipe)대로 폼을 채운다.
 * 설명서를 만들 때와 폼이 조금이라도 다르면 아무것도 제출하지 않고 멈춘다.
 */
(() => {
  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();
  const IGNORED_TYPES = ["hidden", "submit", "button", "reset", "image"];

  function findProblem(form, recipe) {
    for (const { selector, text } of recipe.expect) {
      if (!clean(document.querySelector(selector)?.textContent).includes(text)) {
        return `폼에서 "${text}" 항목을 찾지 못했어요.`;
      }
    }
    const listed = [...recipe.fields, ...recipe.checks].map(({ selector }) => form.querySelector(selector));
    if (listed.includes(null)) return "입력할 칸이 바뀌었어요.";
    // 같은 이름의 라디오 버튼(예: O와 X)은 하나만 적어 두어도 아는 질문으로 본다.
    const names = new Set(listed.map((el) => el.name).filter(Boolean));
    const unknown = [...form.querySelectorAll("input, select, textarea")].find(
      (el) => !IGNORED_TYPES.includes(el.type) && !listed.includes(el) && !(el.name && names.has(el.name)),
    );
    if (unknown) return "처음 보는 질문이 생겼어요.";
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

  /** 폼을 채운다. 문제가 없으면 null, 있으면 이유를 돌려준다. */
  function fillForm(recipe, values) {
    const form = document.querySelector(recipe.form);
    if (!form) return "응모 폼을 찾지 못했어요. 마감됐거나 페이지가 바뀌었을 수 있어요.";
    const problem = findProblem(form, recipe);
    if (problem) return problem;

    for (const { selector, value } of recipe.fields) {
      const el = form.querySelector(selector);
      const text = value.startsWith("text:") ? value.slice(5) : values[value];
      if (!text || (el.maxLength > 0 && text.length > el.maxLength)) return "입력한 내용이 폼과 맞지 않아요.";
      setValue(el, text);
      // 전화번호처럼 페이지가 하이픈을 넣어 고치는 칸은 숫자만 같으면 된다.
      const accepted = el.value === text || (/^\d+$/.test(text) && el.value.replace(/\D/g, "") === text);
      if (!accepted) return "폼이 입력한 내용을 받아들이지 않았어요.";
    }
    for (const { selector } of recipe.checks) {
      const el = form.querySelector(selector);
      if (!el.checked) el.click();
      if (!el.checked) return "동의 항목을 선택하지 못했어요.";
    }
    return null;
  }

  globalThis.DangcheomgakRecipe = {
    /** 페이지 이동 없이 접수 안내를 보여 주는 폼에서, 안내가 화면에 보이는지 확인한다. */
    isDone(recipe) {
      const el = recipe.done && document.querySelector(recipe.done.selector);
      return { done: Boolean(el && el.getClientRects().length > 0 && clean(el.textContent).includes(recipe.done.text)) };
    },
    /** 실행 중 오류가 나면 결과 자체가 없으므로, 부르는 쪽은 filled가 true일 때만 제출해야 한다. */
    fill(recipe, values) {
      const problem = fillForm(recipe, values);
      return { filled: problem === null, problem };
    },
    /** 페이지의 알림창에 막히지 않도록 다음 차례에 누른다. */
    submit(recipe) {
      const button = document.querySelector(recipe.form).querySelector(recipe.submit);
      setTimeout(() => button.click(), 0);
    },
  };
})();
