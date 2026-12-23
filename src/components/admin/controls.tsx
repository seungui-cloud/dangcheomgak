"use client";

import { useId, type ReactNode } from "react";

/** 관리 화면의 입력칸들. 이름표가 항상 보이게 한다. */

export function Text({
  label,
  value,
  onChange,
  hint,
  type = "text",
  placeholder,
  mono,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  type?: "text" | "url" | "date" | "time" | "number";
  placeholder?: string;
  mono?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={`field h-11 ${mono ? "font-mono text-sm" : ""} disabled:opacity-60`}
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-sub">
          {hint}
        </p>
      )}
    </div>
  );
}

export function Area({
  label,
  value,
  onChange,
  hint,
  rows = 3,
  mono,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  rows?: number;
  mono?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`field h-auto py-3 leading-relaxed ${mono ? "font-mono text-sm" : ""}`}
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-sub">
          {hint}
        </p>
      )}
    </div>
  );
}

export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
      </label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value as T)} className="field h-11">
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="size-4" />
      {label}
    </label>
  );
}

export function Section({ title, children, hint }: { title: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <section className="mt-5 rounded-xl bg-card p-4 sm:p-5">
      <h3 className="text-base font-bold">{title}</h3>
      {hint && <p className="mt-1 text-sm text-sub">{hint}</p>}
      <div className="mt-4 grid gap-4">{children}</div>
    </section>
  );
}

/** 항목을 더하고, 빼고, 순서를 바꾸는 목록 */
export function List<T>({
  items,
  onChange,
  make,
  render,
  addLabel,
  itemLabel,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  make: () => T;
  render: (item: T, update: (item: T) => void, index: number) => ReactNode;
  addLabel: string;
  itemLabel: (item: T, index: number) => string;
}) {
  const move = (from: number, to: number) => {
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };
  return (
    <div className="grid gap-3">
      {items.map((item, index) => (
        <div key={index} className="rounded-lg border border-line p-3">
          <div className="mb-3 flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-sub">{itemLabel(item, index)}</span>
            <button
              type="button"
              className="btn min-h-8 px-2 text-sm"
              disabled={index === 0}
              onClick={() => move(index, index - 1)}
              aria-label={`${itemLabel(item, index)} 위로`}
            >
              ↑
            </button>
            <button
              type="button"
              className="btn min-h-8 px-2 text-sm"
              disabled={index === items.length - 1}
              onClick={() => move(index, index + 1)}
              aria-label={`${itemLabel(item, index)} 아래로`}
            >
              ↓
            </button>
            <button
              type="button"
              className="btn min-h-8 px-2 text-sm text-stamp"
              onClick={() => onChange(items.filter((_, i) => i !== index))}
            >
              빼기
            </button>
          </div>
          <div className="grid gap-3">{render(item, (next) => onChange(items.map((old, i) => (i === index ? next : old))), index)}</div>
        </div>
      ))}
      <button type="button" className="btn justify-self-start" onClick={() => onChange([...items, make()])}>
        + {addLabel}
      </button>
    </div>
  );
}
