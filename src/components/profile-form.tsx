"use client";

import { useState, type ChangeEvent, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { daysUntil } from "@/lib/dates";
import { checkReadiness } from "@/lib/readiness";
import { deleteProfile, saveProfile, useProfile } from "@/lib/store";
import { PROFILE_LABELS, type CatalogEvent, type Profile } from "@/lib/types";
import { AddressSearch } from "./address-search";

const EMPTY: Profile = {
  name: "", phone: "", otherPhones: "", email: "", birth: "", gender: "", zip: "", address: "", addressDetail: "", instagram: "",
};

const GENDERS = [
  { value: "female", label: "여성" },
  { value: "male", label: "남성" },
  { value: "", label: "선택 안 함" },
] as const;

const digits = (value: string) => value.replace(/\D/g, "");

function formatPhone(value: string) {
  const d = digits(value).slice(0, 11);
  if (d.length < 4) return d;
  if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, -4)}-${d.slice(-4)}`;
}

function formatBirth(value: string) {
  const d = digits(value).slice(0, 8);
  return [d.slice(0, 4), d.slice(4, 6), d.slice(6)].filter(Boolean).join(".");
}

/** "1990.03.07" → "1990-03-07". 달력에 없는 날짜나 미래 날짜는 빈 문자열 */
function parseBirth(value: string) {
  const d = digits(value);
  if (d.length !== 8) return "";
  const iso = `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`;
  const date = new Date(`${iso}T00:00:00Z`);
  const exists = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso);
  return exists && date.getTime() <= Date.now() && d >= "19000101" ? iso : "";
}

const isPhone = (value: string) => /^01\d{8,9}$/.test(digits(value));

/** 다른 번호는 화면에서 하이픈 넣은 모양으로, 쉼표로 이어 둔다. */
const MAX_OTHER_PHONES = 3;
const splitPhones = (value: string) => (value ? value.split(",") : []);
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

function toProfile(draft: Profile): Profile {
  const trimmed = Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, value.trim()])) as Profile;
  const otherPhones = [...new Set(splitPhones(draft.otherPhones).map(digits))]
    .filter((phone) => phone && phone !== digits(draft.phone))
    .join(",");
  return { ...trimmed, phone: digits(draft.phone), otherPhones, birth: parseBirth(draft.birth) };
}

function validate(draft: Profile) {
  const errors: Partial<Record<keyof Profile, string>> = {};
  if (!draft.name.trim()) errors.name = "이름을 입력해 주세요.";
  if (!isPhone(draft.phone)) errors.phone = "010으로 시작하는 번호를 끝까지 입력해 주세요.";
  if (splitPhones(draft.otherPhones).some((phone) => !isPhone(phone))) {
    errors.otherPhones = "다른 번호도 010으로 시작하는 번호를 끝까지 입력해 주세요. 안 쓰는 칸은 지워 주세요.";
  }
  if (draft.email.trim() && !isEmail(draft.email.trim())) errors.email = "이메일 주소를 다시 확인해 주세요.";
  if (draft.birth && !parseBirth(draft.birth)) errors.birth = "1990.03.07처럼 여덟 자리로 입력해 주세요.";
  return errors;
}

function Section({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section className="border-b border-line px-5 py-7 sm:px-8">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-0.5 text-sm text-sub">{hint}</p>
      <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function ProfileForm({ catalog }: { catalog: CatalogEvent[] }) {
  const profile = useProfile();
  if (profile === undefined) return <p className="py-16 text-center text-sub">불러오는 중이에요.</p>;
  return <ProfileEditor saved={profile} catalog={catalog} />;
}

function ProfileEditor({ saved, catalog }: { saved: Profile | null; catalog: CatalogEvent[] }) {
  const [draft, setDraft] = useState<Profile>(() => ({
    ...EMPTY,
    ...saved,
    phone: formatPhone(saved?.phone ?? ""),
    birth: formatBirth(saved?.birth ?? ""),
  }));
  // 빈 칸도 하나의 줄이어야 해서 다른 번호는 따로 둔다.
  const [others, setOthers] = useState<string[]>(() => splitPhones(saved?.otherPhones ?? "").map(formatPhone));
  const [showErrors, setShowErrors] = useState(false);
  const [message, setMessage] = useState("");

  const current: Profile = { ...draft, otherPhones: others.filter((phone) => digits(phone)).join(",") };
  const errors = validate(current);
  const open = catalog.filter((event) => (daysUntil(event.deadline) ?? 0) >= 0);
  const usable = {
    ...toProfile(current),
    phone: errors.phone ? "" : digits(draft.phone),
    email: errors.email ? "" : draft.email.trim(),
  };
  const ready = open.filter((event) => ["ready", "check"].includes(checkReadiness(event, usable).level)).length;

  function update(patch: Partial<Profile>) {
    setDraft((current) => ({ ...current, ...patch }));
    setMessage("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const firstError = (Object.keys(EMPTY) as (keyof Profile)[]).find((key) => errors[key]);
    if (firstError) {
      setShowErrors(true);
      document.getElementById(firstError)?.focus();
      return;
    }
    setShowErrors(false);
    const next = toProfile(current);
    saveProfile(next);
    setOthers(splitPhones(next.otherPhones).map(formatPhone));
    setMessage("저장했어요.");
  }

  function remove() {
    if (!window.confirm("저장된 내 정보를 모두 삭제할까요? 되돌릴 수 없어요.")) return;
    deleteProfile();
    setDraft(EMPTY);
    setOthers([]);
    setShowErrors(false);
    setMessage("삭제했어요.");
  }

  function field(
    name: Exclude<keyof Profile, "gender" | "otherPhones">,
    {
      format,
      required,
      className = "",
      ...input
    }: InputHTMLAttributes<HTMLInputElement> & { format?: (value: string) => string } = {},
  ) {
    const error = showErrors ? errors[name] : undefined;
    const onChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
      // 중간을 고칠 때 커서가 튀지 않도록, 끝에 입력할 때만 바로 모양을 맞춘다.
      const atEnd = target.selectionStart === target.value.length;
      update({ [name]: format && atEnd ? format(target.value) : target.value });
    };
    return (
      <div className={className}>
        <label htmlFor={name} className="mb-1.5 block text-[15px] font-semibold">
          {PROFILE_LABELS[name]}
          {required && <span className="font-normal text-sub"> 필수</span>}
        </label>
        <input
          id={name}
          name={name}
          className="field"
          value={draft[name]}
          onChange={onChange}
          onBlur={format && (() => update({ [name]: format(draft[name]) }))}
          aria-required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          {...input}
        />
        {error && (
          <p id={`${name}-error`} className="mt-1.5 text-sm text-stamp">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="mt-6 overflow-clip rounded-2xl bg-card">
      <Section title="기본 정보" hint="이름과 휴대폰 번호는 거의 모든 이벤트에서 물어봐요.">
        {field("name", { required: true, autoComplete: "name", placeholder: "홍길동" })}
        {field("phone", {
          required: true, type: "tel", inputMode: "numeric", autoComplete: "tel", placeholder: "010-0000-0000", format: formatPhone,
        })}
        <OtherPhones
          phones={others}
          error={showErrors ? errors.otherPhones : undefined}
          onChange={(next) => {
            setOthers(next);
            setMessage("");
          }}
        />
        {field("email", { type: "email", autoComplete: "email", placeholder: "name@example.com" })}
        {field("birth", { inputMode: "numeric", autoComplete: "bday", placeholder: "1990.03.07", format: formatBirth })}
        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 text-[15px] font-semibold">{PROFILE_LABELS.gender}</legend>
          <div className="grid grid-cols-3 gap-1 rounded-[10px] bg-[#eef1f8] p-1">
            {GENDERS.map(({ value, label }, index) => (
              <label
                key={value}
                className="flex h-11 cursor-pointer items-center justify-center rounded-lg text-sub has-checked:bg-card has-checked:font-bold has-checked:text-ink has-checked:shadow-sm has-focus-visible:outline-3 has-focus-visible:outline-stamp"
              >
                <input
                  type="radio"
                  id={index === 0 ? "gender" : undefined}
                  name="gender"
                  className="sr-only"
                  checked={draft.gender === value}
                  onChange={() => update({ gender: value })}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </Section>

      <Section title="경품 받을 주소" hint="실물 경품을 보내 주는 이벤트에서만 써요.">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:col-span-2">
          {field("zip", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 5, placeholder: "00000" })}
          <AddressSearch
            onSelect={(zip, address) => {
              update({ zip, address });
              document.getElementById("addressDetail")?.focus();
            }}
          />
        </div>
        {field("address", { autoComplete: "address-line1", className: "sm:col-span-2" })}
        {field("addressDetail", { autoComplete: "address-line2", placeholder: "동, 호수", className: "sm:col-span-2" })}
      </Section>

      <Section title="SNS" hint="댓글이나 팔로우 이벤트에서 아이디를 물어볼 때 써요.">
        {field("instagram", { placeholder: "@ 없이 입력", autoCapitalize: "none", className: "sm:col-span-2" })}
      </Section>

      {/* 휴대폰에서는 저장 버튼이 하단 메뉴 바로 위에 붙어 있어 긴 폼 중간에서도 누를 수 있다. */}
      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 border-t border-line bg-card/95 px-5 pt-3 pb-4 backdrop-blur sm:static sm:border-0 sm:px-8 sm:pt-6 sm:pb-0">
        <p className="text-sm font-semibold sm:text-base" aria-live="polite">
          이벤트 {open.length}건 중 <span className="text-ok">{ready}건</span>의 응모 정보가 준비돼요.
        </p>
        <button type="submit" className="btn btn-primary mt-3 h-[52px] w-full text-base sm:mt-4">
          저장
        </button>
      </div>
      <div className="px-5 pb-4 sm:px-8 sm:pb-6">
        <div className="mt-2 flex min-h-11 items-center justify-between">
          <p role="status" className="font-semibold text-ok">
            {message}
          </p>
          {saved && (
            <button type="button" className="link min-h-11 px-1 text-sm text-sub" onClick={remove}>
              저장된 정보 모두 삭제
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

/** 번호가 여럿인 사람을 위한 다른 번호. 자동 응모 확인 화면에서 이번에 쓸 번호를 고른다. */
function OtherPhones({
  phones,
  error,
  onChange,
}: {
  phones: string[];
  error?: string;
  onChange: (phones: string[]) => void;
}) {
  const set = onChange;
  return (
    <div className="sm:col-span-2">
      {phones.length > 0 && (
        <fieldset aria-describedby={error ? "otherPhones-error" : undefined}>
          <legend id="otherPhones" tabIndex={-1} className="mb-1.5 text-[15px] font-semibold">
            {PROFILE_LABELS.otherPhones}
          </legend>
          <div className="grid gap-2">
            {phones.map((phone, index) => (
              <div key={index} className="flex gap-2">
                <input
                  aria-label={`다른 번호 ${index + 1}`}
                  className="field"
                  type="tel"
                  inputMode="numeric"
                  placeholder="010-0000-0000"
                  value={phone}
                  onChange={({ target }) => {
                    // 중간을 고칠 때 커서가 튀지 않도록, 끝에 입력할 때만 바로 모양을 맞춘다.
                    const atEnd = target.selectionStart === target.value.length;
                    const next = atEnd ? formatPhone(target.value) : target.value;
                    set(phones.map((item, i) => (i === index ? next : item)));
                  }}
                  onBlur={() => set(phones.map((item, i) => (i === index ? formatPhone(item) : item)))}
                />
                <button
                  type="button"
                  className="btn h-[52px] shrink-0 px-3.5 text-sm"
                  onClick={() => set(phones.filter((_, i) => i !== index))}
                >
                  빼기
                </button>
              </div>
            ))}
          </div>
        </fieldset>
      )}
      {error && (
        <p id="otherPhones-error" className="mt-1.5 text-sm text-stamp">
          {error}
        </p>
      )}
      {phones.length < MAX_OTHER_PHONES && (
        <button type="button" className="link mt-1 min-h-11 text-sm font-semibold" onClick={() => set([...phones, ""])}>
          + 다른 번호 추가
        </button>
      )}
      {phones.length > 0 && (
        <p className="text-sm text-sub">
          자동 응모할 때 이번에 쓸 번호를 골라요. 대부분 1인 1회라, 같은 이벤트에 번호만 바꿔 여러 번 내면 당첨이 취소될 수 있어요.
        </p>
      )}
    </div>
  );
}
