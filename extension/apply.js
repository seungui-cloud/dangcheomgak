// 자동 응모 확인 화면. 확장 프로그램과 앱이 함께 쓰며, 서로 다른 부분은 platform.js에 있다.
const $ = (id) => document.getElementById(id);
const eventId = location.hash.slice(1);

const LABELS = { name: "이름", phone: "휴대폰 번호", email: "이메일" };

function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function say(text) {
  $("message").textContent = text;
  $("message").hidden = !text;
}

function today() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

/** 설명서의 값 이름에 실제 값을 연결한다. */
function collectValues(profile, answers) {
  const { phone } = profile;
  return {
    ...Object.fromEntries(Object.entries(profile).map(([key, value]) => [`profile.${key}`, value])),
    "phone.1": phone.slice(0, 3),
    "phone.2": phone.slice(3, -4),
    "phone.3": phone.slice(-4),
    ...Object.fromEntries(Object.entries(answers).map(([key, value]) => [`answer.${key}`, value])),
  };
}

function render({ title, host, fields, auto }, profile) {
  $("host").textContent = host;
  $("title").textContent = title;
  $("profile").replaceChildren(
    ...fields.flatMap((field) => [
      element("dt", { textContent: LABELS[field] ?? field }),
      element("dd", { textContent: profile[field] }),
    ]),
  );
  $("questions").replaceChildren(
    ...auto.questions.map(({ id, label, hint, multiline, maxLength, options, optional }) => {
      const title = optional ? `${label} (선택)` : label;
      if (options) {
        return element(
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
      }
      const input = element(multiline ? "textarea" : "input", { name: id, required: !optional, maxLength });
      if (multiline) input.rows = 4;
      else input.type = "text";
      return element("label", { className: "question" }, title, element("small", { textContent: hint }), input);
    }),
  );
  $("consents").replaceChildren(
    ...auto.consents.map(({ label, detail }) =>
      element(
        "label",
        { className: "consent" },
        element("input", { type: "checkbox", required: true }),
        element("span", {}, label, element("small", { textContent: detail })),
      ),
    ),
  );
  $("form").hidden = false;
}

async function start() {
  const { event, profile, submitted } = await Platform.load(eventId);
  if (!event?.auto) throw new Error("자동 응모를 지원하지 않는 이벤트예요.");
  if (event.deadline < today()) throw new Error("마감된 이벤트예요.");

  const missing = event.fields.filter((field) => !profile?.[field]);
  if (missing.length > 0) {
    throw new Error(`내 정보에서 먼저 저장해 주세요: ${missing.map((field) => LABELS[field] ?? field).join(", ")}`);
  }
  render(event, profile);
  if (submitted) {
    say("이미 한 번 제출한 이벤트예요. 1인 1회라면 다시 응모하지 마세요.");
  }

  $("form").onsubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    const answers = Object.fromEntries([...new FormData($("form"))].map(([key, value]) => [key, value.trim()]));
    const blank = event.auto.questions.find(({ id, optional }) => !optional && !answers[id]);
    if (blank) return say(`"${blank.label}"에 답해 주세요.`);
    // 권한 요청은 클릭 직후에만 할 수 있어 가장 먼저 한다.
    const allowed = await Platform.allow(event);
    if (!allowed) return say("이벤트 페이지 접근을 허용해야 응모할 수 있어요.");

    $("primary").disabled = true;
    say("응모하고 있어요. 열린 이벤트 페이지를 확인해 주세요.");
    try {
      if (await Platform.apply(event, collectValues(profile, answers))) {
        $("form").hidden = true;
        say("응모함에 기록했어요.");
      } else {
        say("접수되지 않았다면 이벤트 페이지에서 직접 확인해 주세요. 응모함에는 기록하지 않았어요.");
      }
    } catch (error) {
      console.error("[당첨각]", error);
      say(error.message);
    }
    $("primary").disabled = false;
  };
}

$("back").onclick = () => Platform.goHome();
start().catch((error) => {
  console.error("[당첨각]", error);
  $("title").textContent = "자동 응모를 할 수 없어요";
  say(error.message);
});
