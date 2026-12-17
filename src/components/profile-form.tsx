"use client";

import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { deleteProfile, saveProfile, useProfile } from "@/lib/store";
import type { Profile } from "@/lib/types";

type TextField = Exclude<keyof Profile, "gender">;

const FIELDS: ({ name: TextField; label: string; wide?: boolean } & InputHTMLAttributes<HTMLInputElement>)[] = [
  { name: "name", label: "이름", required: true, autoComplete: "name" },
  {
    name: "phone",
    label: "휴대폰 번호",
    required: true,
    type: "tel",
    autoComplete: "tel",
    placeholder: "010-0000-0000",
    pattern: "01[0-9][\\s\\-]?[0-9]{3,4}[\\s\\-]?[0-9]{4}",
    title: "010으로 시작하는 휴대폰 번호",
  },
  { name: "email", label: "이메일", type: "email", autoComplete: "email" },
  { name: "birth", label: "생년월일", type: "date", autoComplete: "bday" },
  { name: "zip", label: "우편번호", inputMode: "numeric", autoComplete: "postal-code", maxLength: 5 },
  { name: "instagram", label: "인스타그램 아이디" },
  { name: "address", label: "주소", autoComplete: "address-line1", wide: true },
  { name: "addressDetail", label: "상세주소", autoComplete: "address-line2", wide: true },
];

export function ProfileForm() {
  const profile = useProfile();
  const [message, setMessage] = useState("");

  if (profile === undefined) return <p className="py-16 text-center text-sub">불러오는 중이에요.</p>;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: keyof Profile) => String(form.get(name) ?? "").trim();
    saveProfile({
      name: text("name"),
      phone: text("phone").replace(/\D/g, ""),
      email: text("email"),
      birth: text("birth"),
      gender: text("gender") as Profile["gender"],
      zip: text("zip"),
      address: text("address"),
      addressDetail: text("addressDetail"),
      instagram: text("instagram"),
    });
    setMessage("저장했어요.");
  }

  function remove() {
    if (!window.confirm("저장된 내 정보를 모두 삭제할까요? 되돌릴 수 없어요.")) return;
    deleteProfile();
    setMessage("삭제했어요.");
  }

  return (
    <form
      key={profile ? "saved" : "empty"}
      onSubmit={submit}
      onChange={() => setMessage("")}
      className="mt-6 rounded-xl bg-card p-5 sm:p-7"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {FIELDS.map(({ name, label, wide, ...input }) => (
          <label key={name} className={`grid content-start gap-1.5 font-semibold ${wide ? "sm:col-span-2" : ""}`}>
            <span>
              {label}
              {input.required && <span className="font-normal text-sub"> (필수)</span>}
            </span>
            <input className="field font-normal" name={name} defaultValue={profile?.[name] ?? ""} {...input} />
          </label>
        ))}
        <label className="grid content-start gap-1.5 font-semibold">
          성별
          <select className="field font-normal" name="gender" defaultValue={profile?.gender ?? ""}>
            <option value="">입력 안 함</option>
            <option value="female">여성</option>
            <option value="male">남성</option>
          </select>
        </label>
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary">
          저장
        </button>
        {profile && (
          <button type="button" className="btn" onClick={remove}>
            모두 삭제
          </button>
        )}
        <p role="status" className="font-semibold text-ok">
          {message}
        </p>
      </div>
    </form>
  );
}
