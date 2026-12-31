"use client";

import { formatValue, parseValue, type ValueParts } from "@/lib/admin-draft";
import { PROFILE_LABELS, type AutoApply, type RecipeButton, type RecipeCheck, type RecipeField, type RecipeScreen } from "@/lib/types";
import { Area, Check, List, Section, Select, Text } from "./controls";

type Question = AutoApply["questions"][number];
type Consent = AutoApply["consents"][number];
type Page = NonNullable<AutoApply["recipe"]["pages"]>[number];

const VALUE_KINDS: { value: ValueParts["kind"]; label: string }[] = [
  { value: "profile", label: "내 정보" },
  { value: "phone", label: "휴대폰 번호 나눠서" },
  { value: "answer", label: "확인 화면에서 받은 답" },
  { value: "text", label: "정해진 글자" },
  { value: "consent", label: "동의했을 때만 넣는 글자" },
];

/** 자동 응모 설명서 편집. 질문(확인 화면에서 묻는 것), 동의, 폼에서 채울 칸과 누를 버튼. */
export function AutoEditor({ auto, onChange }: { auto: AutoApply; onChange: (auto: AutoApply) => void }) {
  const set = <K extends keyof AutoApply>(key: K, value: AutoApply[K]) => onChange({ ...auto, [key]: value });
  const recipe = auto.recipe;
  const setRecipe = (next: Partial<AutoApply["recipe"]>) => set("recipe", { ...recipe, ...next });
  const context = { questions: auto.questions, consents: auto.consents };

  return (
    <>
      <Section
        title="확인 화면에서 물을 질문"
        hint="응모 전에 사용자에게 물어볼 답이에요. 폼의 선택지 글자와 똑같이 적어야 골라져요. 성별·나이·지역처럼 그 사람에 대한 질문은 '개인 정보 질문'에 체크해요."
      >
        <List<Question>
          items={auto.questions}
          onChange={(questions) => set("questions", questions)}
          make={() => ({ id: `q${auto.questions.length + 1}`, label: "", hint: "", maxLength: 100 })}
          addLabel="질문 더하기"
          itemLabel={(question, index) => `${index + 1}. ${question.label || "(제목 없음)"}`}
          render={(question, update) => (
            <>
              <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
                <Text label="질문" value={question.label} onChange={(label) => update({ ...question, label })} />
                <Text
                  label="질문 id"
                  mono
                  value={question.id}
                  onChange={(id) => update({ ...question, id: id.replace(/[^A-Za-z0-9_-]/g, "") })}
                />
              </div>
              <Text label="도움말" value={question.hint} onChange={(hint) => update({ ...question, hint })} />
              <Area
                label="선택지 (한 줄에 하나, 비우면 글자로 답해요)"
                rows={Math.max(2, (question.options?.length ?? 0) + 1)}
                value={(question.options ?? []).join("\n")}
                onChange={(text) => update({ ...question, options: text.split("\n") })}
              />
              {!(question.options ?? []).some((option) => option.trim()) && (
                <Text
                  label="미리 넣을 글자 (선택)"
                  hint="{profile.name}, {phone.1}-{phone.2}-{phone.3}처럼 적으면 고른 사람의 정보로 바꿔 넣어요. 이름과 번호를 한 칸에 받는 폼에 써요."
                  value={question.prefill ?? ""}
                  onChange={(prefill) => update({ ...question, prefill })}
                />
              )}
              {!(question.options ?? []).some((option) => option.trim()) && !question.prefill?.trim() && !question.personal && (
                <Area
                  label={`답변 모음 (한 줄에 하나${question.pool?.length ? `, ${question.pool.filter((text) => text.trim()).length}개` : ""})`}
                  hint="기대평·소감·후기·응원 글처럼 정답이 없는 칸에만 20개쯤 적어요. 응모하는 사람마다 하나씩 선착순으로 들어가고, 다 쓰면 직접 적게 해요. 말투와 길이를 서로 다르게 쓰고, 사는 곳·자격·이메일처럼 사실을 묻는 칸에는 쓰지 않아요."
                  rows={Math.min(12, Math.max(3, (question.pool?.length ?? 0) + 1))}
                  value={(question.pool ?? []).join("\n")}
                  onChange={(text) => update({ ...question, pool: text.split("\n") })}
                />
              )}
              <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
                <div className="w-28">
                  <Text
                    label="최대 글자 수"
                    type="number"
                    value={String(question.maxLength)}
                    onChange={(value) => update({ ...question, maxLength: Number(value) || 0 })}
                  />
                </div>
                <Check label="여러 줄" checked={!!question.multiline} onChange={(multiline) => update({ ...question, multiline })} />
                <Check label="비워 둘 수 있음" checked={!!question.optional} onChange={(optional) => update({ ...question, optional })} />
                <Check label="개인 정보 질문" checked={!!question.personal} onChange={(personal) => update({ ...question, personal })} />
              </div>
            </>
          )}
        />
      </Section>

      <Section title="동의" hint="폼의 동의 문구를 그대로 옮겨요. 필수 동의는 사용자가 모두 직접 체크해야 응모할 수 있어요.">
        <List<Consent>
          items={auto.consents}
          onChange={(consents) => set("consents", consents)}
          make={() => ({ label: "", detail: "" })}
          addLabel="동의 더하기"
          itemLabel={(consent, index) => `${index}번 ${consent.label || "(제목 없음)"}`}
          render={(consent, update) => (
            <>
              <Text label="동의 제목" value={consent.label} onChange={(label) => update({ ...consent, label })} />
              <Area label="동의 내용" rows={4} value={consent.detail} onChange={(detail) => update({ ...consent, detail })} />
              <Check label="선택 동의 (마케팅 수신 등)" checked={!!consent.optional} onChange={(optional) => update({ ...consent, optional })} />
            </>
          )}
        />
      </Section>

      <Section title="응모 폼" hint="앞 화면이 있으면 아래 '앞 화면'에 적고, 여기에는 제출 버튼이 있는 마지막 화면을 적어요.">
        <Text
          label="응모 폼 주소 (이벤트 주소와 다를 때)"
          type="url"
          mono
          value={recipe.url ?? ""}
          onChange={(url) => setRecipe({ url })}
        />
        <ScreenEditor screen={recipe} onChange={(screen) => setRecipe(screen)} context={context} />
        <ButtonEditor
          label="제출 버튼"
          button={recipe.submit ?? ""}
          onChange={(submit) => setRecipe({ submit })}
        />
        <Check
          label="채우기만 하고 제출은 사용자가 직접 (로그인·사진 첨부가 필요한 폼)"
          checked={!!recipe.stopBeforeSubmit}
          onChange={(stop) => setRecipe({ stopBeforeSubmit: stop ? true : undefined })}
        />
        <Text
          label="제출 확인 창 문구 (페이지가 '제출할까요?' 같은 창을 띄울 때만)"
          value={recipe.confirm ?? ""}
          onChange={(confirm) => setRecipe({ confirm })}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Text
            label="접수 확인 위치"
            mono
            value={recipe.done?.selector ?? ""}
            onChange={(selector) => setRecipe({ done: { selector, text: recipe.done?.text ?? "" } })}
          />
          <Text
            label="접수 확인 문구"
            hint="이 문구가 보이면 접수된 것으로 봐요"
            value={recipe.done?.text ?? ""}
            onChange={(text) => setRecipe({ done: { selector: recipe.done?.selector || "body", text } })}
          />
        </div>
      </Section>

      <Section title="앞 화면" hint="'다음'을 눌러 넘어가는 화면들이에요. 답에 따라 건너뛰는 화면이 있으면 나올 수 있는 화면을 모두 적어요.">
        <List<Page>
          items={recipe.pages ?? []}
          onChange={(pages) => setRecipe({ pages })}
          make={() => ({ form: recipe.form, expect: [{ selector: recipe.form, text: "" }], fields: [], checks: [], next: "" })}
          addLabel="앞 화면 더하기"
          itemLabel={(page, index) => `${index + 1}번째 화면 ${page.expect[0]?.text ? `(${page.expect[0].text})` : ""}`}
          render={(page, update) => (
            <>
              <ScreenEditor screen={page} onChange={(screen) => update({ ...page, ...screen })} context={context} />
              <ButtonEditor label="다음 버튼" button={page.next} onChange={(next) => update({ ...page, next })} />
            </>
          )}
        />
      </Section>
    </>
  );
}

type Context = { questions: Question[]; consents: Consent[] };

function ScreenEditor({
  screen,
  onChange,
  context,
}: {
  screen: RecipeScreen;
  onChange: (screen: RecipeScreen) => void;
  context: Context;
}) {
  const set = (next: Partial<RecipeScreen>) =>
    onChange({ form: screen.form, expect: screen.expect, fields: screen.fields, checks: screen.checks, ...next });
  return (
    <>
      <Text
        label="응모 칸을 모두 담은 요소 (선택자)"
        mono
        value={screen.form}
        onChange={(form) => set({ form })}
      />
      <div>
        <p className="mb-2 text-sm font-semibold">이 화면이 맞는지 확인할 문구</p>
        <List
          items={screen.expect}
          onChange={(expect) => set({ expect })}
          make={() => ({ selector: screen.form, text: "" })}
          addLabel="확인 문구 더하기"
          itemLabel={(match) => match.text || "(문구 없음)"}
          render={(match, update) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="위치 (선택자)" mono value={match.selector} onChange={(selector) => update({ ...match, selector })} />
              <Text label="문구" value={match.text} onChange={(text) => update({ ...match, text })} />
            </div>
          )}
        />
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">채울 칸</p>
        <List<RecipeField>
          items={screen.fields}
          onChange={(fields) => set({ fields })}
          make={() => ({ question: "", value: "profile.name" })}
          addLabel="칸 더하기"
          itemLabel={(field) => ("question" in field ? field.question : field.selector) || "(비어 있음)"}
          render={(field, update) => <FieldEditor field={field} onChange={update} context={context} />}
        />
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">체크할 칸 (동의 체크박스 등)</p>
        <List<RecipeCheck>
          items={screen.checks}
          onChange={(checks) => set({ checks })}
          make={() => ({ selector: "" })}
          addLabel="체크 칸 더하기"
          itemLabel={(check) => check.text || check.selector || "(비어 있음)"}
          render={(check, update) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="선택자" mono value={check.selector} onChange={(selector) => update({ ...check, selector })} />
              <Text
                label="글자 (선택자에 맞는 것이 여럿일 때)"
                value={check.text ?? ""}
                onChange={(text) => update({ ...check, text })}
              />
            </div>
          )}
        />
      </div>
    </>
  );
}

function FieldEditor({
  field,
  onChange,
  context,
}: {
  field: RecipeField;
  onChange: (field: RecipeField) => void;
  context: Context;
}) {
  const byQuestion = "question" in field;
  const target = byQuestion ? field.question : field.selector;
  const parts = parseValue(field.value);
  const base = { value: field.value, ...(field.optional ? { optional: true } : {}) };
  const setTarget = (question: boolean, text: string) =>
    onChange(question ? { ...base, question: text } : { ...base, selector: text });
  const setValue = (next: Partial<ValueParts>) => {
    const merged = { ...parts, ...next };
    if (next.kind && next.kind !== parts.kind) {
      merged.key = {
        profile: "name",
        phone: "1",
        answer: context.questions[0]?.id ?? "",
        text: "",
        consent: "0",
      }[next.kind];
      merged.text = "";
    }
    onChange({ ...field, value: formatValue(merged) });
  };

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
        <Select
          label="찾는 방법"
          value={byQuestion ? "question" : "selector"}
          options={[
            { value: "question", label: "질문 제목" },
            { value: "selector", label: "선택자" },
          ]}
          onChange={(how) => setTarget(how === "question", target)}
        />
        <Text
          label={byQuestion ? "질문 제목 (일부만 적어도 돼요)" : "선택자"}
          mono={!byQuestion}
          value={target}
          onChange={(text) => setTarget(byQuestion, text)}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
        <Select label="넣을 값" value={parts.kind} options={VALUE_KINDS} onChange={(kind) => setValue({ kind })} />
        {parts.kind === "profile" && (
          <Select
            label="내 정보"
            value={parts.key}
            options={Object.entries(PROFILE_LABELS).map(([value, label]) => ({ value, label }))}
            onChange={(key) => setValue({ key })}
          />
        )}
        {parts.kind === "phone" && (
          <Select
            label="번호 부분"
            value={parts.key}
            options={[
              { value: "1", label: "앞 (010)" },
              { value: "2", label: "가운데" },
              { value: "3", label: "끝" },
            ]}
            onChange={(key) => setValue({ key })}
          />
        )}
        {parts.kind === "answer" && (
          <Select
            label="질문"
            value={parts.key}
            options={[
              ...(context.questions.some((question) => question.id === parts.key) ? [] : [{ value: parts.key, label: "(질문을 골라 주세요)" }]),
              ...context.questions.map((question) => ({ value: question.id, label: `${question.label || question.id}` })),
            ]}
            onChange={(key) => setValue({ key })}
          />
        )}
        {parts.kind === "text" && <Text label="글자" value={parts.text} onChange={(text) => setValue({ text })} />}
        {parts.kind === "consent" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="동의"
              value={parts.key}
              options={
                context.consents.length > 0
                  ? context.consents.map((consent, index) => ({ value: String(index), label: `${index}번 ${consent.label}` }))
                  : [{ value: parts.key, label: "(동의를 먼저 더해 주세요)" }]
              }
              onChange={(key) => setValue({ key })}
            />
            <Text label="동의했을 때 넣을 글자" value={parts.text} onChange={(text) => setValue({ text })} />
          </div>
        )}
      </div>
      <Check
        label="답이 비었으면 건너뛰기 (폼에서도 필수가 아닌 질문만)"
        checked={!!field.optional}
        onChange={(optional) => onChange({ ...field, optional })}
      />
    </>
  );
}

function ButtonEditor({
  label,
  button,
  onChange,
}: {
  label: string;
  button: RecipeButton;
  onChange: (button: RecipeButton) => void;
}) {
  const selector = typeof button === "string" ? button : button.selector;
  const text = typeof button === "string" ? "" : button.text;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Text label={`${label} (선택자)`} mono value={selector} onChange={(next) => onChange(text ? { selector: next, text } : next)} />
      <Text
        label="버튼 글자 (모양이 같은 버튼이 여럿일 때)"
        value={text}
        onChange={(next) => onChange(next ? { selector, text: next } : selector)}
      />
    </div>
  );
}
