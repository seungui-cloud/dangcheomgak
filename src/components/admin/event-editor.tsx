"use client";

import { useEffect, useMemo, useState } from "react";
import { cleanEvent, newAuto, suggestId, type EventSource, type FormKind } from "@/lib/admin-draft";
import { canonical, checkEvent } from "@/lib/event-check";
import { METHODS, PROFILE_LABELS, type CatalogEvent, type Method, type Task } from "@/lib/types";
import { AutoEditor } from "./auto-editor";
import { Area, Check, List, Section, Select, Text } from "./controls";
import { PagePreview, usePreviewOpen, useWide, type PreviewTarget } from "./page-preview";

type Preview = {
  added: { id: string }[];
  updated: { id: string; keys: string[] }[];
};

const SOURCE_TEXT: Record<EventSource, string> = {
  code: "코드(events.ts)에 있는 이벤트예요. 여기서 저장하면 DB에 올라가 코드보다 먼저 쓰여요.",
  db: "스크립트로 DB에 올린 이벤트예요. 여기서 저장하면 이후 스크립트가 덮어쓰지 않아요.",
  admin: "관리 화면에서 고친 이벤트예요. 스크립트(events:publish)가 덮어쓰지 않아요.",
};

/** 이벤트 하나를 고치거나 새로 만든다. 저장은 미리 보기로 바뀌는 칸을 확인한 뒤에만 한다. */
export function EventEditor({
  initial,
  isNew,
  source,
  takenIds,
  onSaved,
  onClose,
}: {
  initial: CatalogEvent;
  isNew: boolean;
  source?: EventSource;
  takenIds: Set<string>;
  onSaved: (event: CatalogEvent) => void;
  onClose: () => void;
}) {
  // 새 이벤트의 id는 공고 주소·마감일·참여 방법으로 자동으로 정한다. 직접 고치면 그 뒤로는 그대로 둔다.
  const [idTouched, setIdTouched] = useState(false);
  const [draft, setDraft] = useState<CatalogEvent>(() => {
    const copy = structuredClone(initial);
    return isNew && copy.url ? { ...copy, id: suggestId(copy, takenIds) } : copy;
  });
  const [tab, setTab] = useState<"form" | "json">("form");
  // 넓은 화면에서는 오른쪽에 이벤트 페이지를 띄워 두고 보며 입력한다.
  const [previewWanted, setPreviewOpen] = usePreviewOpen();
  const previewOpen = useWide() && previewWanted;
  useEffect(() => {
    document.documentElement.classList.toggle("admin-split", previewOpen);
    return () => document.documentElement.classList.remove("admin-split");
  }, [previewOpen]);
  const previewTargets = useMemo(() => {
    const all: PreviewTarget[] = [
      { label: "공고", url: draft.url },
      { label: "응모 폼", url: draft.applyUrl ?? "" },
      { label: "자동 응모 주소", url: draft.auto?.recipe.url ?? "" },
    ];
    return all.filter((target, index) => target.url.trim() && all.findIndex((other) => other.url.trim() === target.url.trim()) === index);
  }, [draft.url, draft.applyUrl, draft.auto?.recipe.url]);
  const [json, setJson] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [leaving, setLeaving] = useState(false);

  const cleaned = useMemo(() => cleanEvent(draft), [draft]);
  const dirty = canonical(cleaned) !== canonical(cleanEvent(initial));
  const problems = useMemo(() => {
    const found = checkEvent(cleaned)
      .map((problem) => problem.replace(/^[^:]*: /, ""))
      .map((problem) => (isNew && !cleaned.id && problem.startsWith("id는") ? "공고 주소를 넣으면 id가 자동으로 정해져요." : problem));
    if (isNew && takenIds.has(cleaned.id)) found.unshift("이미 있는 id예요. 다른 id를 적어 주세요.");
    return found;
  }, [cleaned, isNew, takenIds]);

  const edit = (next: Partial<CatalogEvent>) => {
    setDraft((old) => {
      const merged = { ...old, ...next };
      const auto = isNew && !idTouched && !("id" in next) && merged.url.trim() !== "";
      return auto ? { ...merged, id: suggestId(merged, takenIds) } : merged;
    });
    setPreview(null);
    setMessage(null);
  };

  async function send(dryRun: boolean) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ events: [cleaned], dryRun }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const details = Array.isArray(result.problems) ? ` (${result.problems.join(", ")})` : "";
        setMessage({ text: `${result.error ?? `저장하지 못했어요 (${response.status})`}${details}`, error: true });
        return;
      }
      if (dryRun) {
        setPreview(result);
        if (result.added.length + result.updated.length === 0) setMessage({ text: "올라가 있는 내용과 같아서 바꿀 게 없어요." });
      } else {
        setPreview(null);
        setMessage({ text: "저장했어요. 사이트와 앱에 바로 반영돼요." });
        onSaved(cleaned);
      }
    } catch {
      setMessage({ text: "서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.", error: true });
    } finally {
      setBusy(false);
    }
  }

  function openJson() {
    setJson(JSON.stringify(cleaned, null, 2));
    setJsonError("");
    setTab("json");
  }

  function applyJson() {
    try {
      const parsed = JSON.parse(json) as CatalogEvent;
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error("객체가 아니에요");
      if (!isNew && parsed.id !== initial.id) throw new Error("이미 있는 이벤트의 id는 바꿀 수 없어요");
      edit(parsed);
      setTab("form");
    } catch (error) {
      setJsonError(`JSON을 읽지 못했어요: ${(error as Error).message}`);
    }
  }

  const tasks = draft.tasks.map((task) => (typeof task === "string" ? { text: task, url: "" } : task));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {leaving ? (
          <>
            <span className="text-sm font-semibold text-stamp">저장하지 않은 변경이 있어요.</span>
            <button type="button" className="btn" onClick={onClose}>
              버리고 목록으로
            </button>
            <button type="button" className="btn" onClick={() => setLeaving(false)}>
              계속 고치기
            </button>
          </>
        ) : (
          <button type="button" className="btn" onClick={() => (dirty ? setLeaving(true) : onClose())}>
            ← 목록
          </button>
        )}
      </div>
      <h2 className="mt-4 text-xl font-extrabold tracking-tight">{isNew ? "새 이벤트" : draft.title || initial.id}</h2>
      {!isNew && source && <p className="mt-1 text-sm text-sub">{SOURCE_TEXT[source]}</p>}

      {previewOpen && <PagePreview targets={previewTargets} onClose={() => setPreviewOpen(false)} />}
      <div role="tablist" className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "form"}
          className={`btn ${tab === "form" ? "btn-primary" : ""}`}
          onClick={() => setTab("form")}
        >
          입력칸으로
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "json"}
          className={`btn ${tab === "json" ? "btn-primary" : ""}`}
          onClick={openJson}
        >
          JSON으로
        </button>
        {!previewOpen && (
          <button type="button" className="btn ml-auto hidden lg:inline-flex" onClick={() => setPreviewOpen(true)}>
            오른쪽에 이벤트 페이지 띄우기
          </button>
        )}
      </div>

      {tab === "json" ? (
        <Section title="JSON" hint="고친 뒤 '적용'을 눌러야 입력칸과 저장에 반영돼요.">
          <Area label="이벤트 JSON" rows={24} mono value={json} onChange={setJson} />
          {jsonError && (
            <p role="alert" className="text-sm font-semibold text-stamp">
              {jsonError}
            </p>
          )}
          <div className="flex gap-2">
            <button type="button" className="btn btn-primary" onClick={applyJson}>
              적용
            </button>
            <button type="button" className="btn" onClick={() => setTab("form")}>
              취소
            </button>
          </div>
        </Section>
      ) : (
        <>
          <Section title="기본 정보">
            <Text
              label="id"
              mono
              disabled={!isNew}
              value={draft.id}
              hint={
                isNew
                  ? "공고 주소, 마감일, 참여 방법으로 자동으로 정해져요(예: 1894-2026-12-quiz). 직접 고쳐도 돼요. 저장한 뒤에는 바꿀 수 없어요."
                  : undefined
              }
              onChange={(id) => {
                setIdTouched(true);
                edit({ id: id.toLowerCase().replace(/[^a-z0-9-]/g, "") });
              }}
            />
            <Text label="제목" value={draft.title} onChange={(title) => edit({ title })} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Text label="주최" value={draft.host} onChange={(host) => edit({ host })} />
              <Select
                label="참여 방법"
                value={draft.method}
                options={Object.entries(METHODS).map(([value, label]) => ({ value: value as Method, label }))}
                onChange={(method) => edit({ method })}
              />
            </div>
            <Text label="공고 주소" type="url" mono value={draft.url} onChange={(url) => edit({ url })} />
            <Text
              label="응모 폼 주소 (공고와 다를 때)"
              type="url"
              mono
              value={draft.applyUrl ?? ""}
              onChange={(applyUrl) => edit({ applyUrl })}
            />
            <Text label="경품" value={draft.prize} onChange={(prize) => edit({ prize })} />
            <div className="grid gap-4 sm:grid-cols-4">
              <Text label="마감일" type="date" value={draft.deadline} onChange={(deadline) => edit({ deadline })} />
              <Text
                label="마감 시각"
                type="time"
                value={draft.deadlineTime ?? ""}
                onChange={(deadlineTime) => edit({ deadlineTime })}
                hint="'오후 6시까지'처럼 시각이 있을 때만. 지나면 목록에서 빠져요."
              />
              <Text label="발표일" type="date" value={draft.announceDate} onChange={(announceDate) => edit({ announceDate })} />
              <Text label="원문 확인한 날" type="date" value={draft.verifiedAt} onChange={(verifiedAt) => edit({ verifiedAt })} />
            </div>
            <Area
              label="안내 글"
              rows={4}
              value={draft.note}
              hint="사용자에게 보이는 글이에요. 마감, 발표, 상품을 먼저 적어요."
              onChange={(note) => edit({ note })}
            />
          </Section>

          <Section title="응모에 필요한 내 정보">
            <div className="flex flex-wrap gap-x-5">
              {Object.entries(PROFILE_LABELS).map(([key, label]) => (
                <Check
                  key={key}
                  label={label}
                  checked={draft.fields.includes(key as keyof typeof PROFILE_LABELS)}
                  onChange={(on) =>
                    edit({
                      fields: on
                        ? (Object.keys(PROFILE_LABELS) as (keyof typeof PROFILE_LABELS)[]).filter(
                            (field) => field === key || draft.fields.includes(field),
                          )
                        : draft.fields.filter((field) => field !== key),
                    })
                  }
                />
              ))}
            </div>
          </Section>

          <Section title="참여 대상" hint="공고에 조건이 있을 때만 적어요.">
            <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
              <Text
                label="최소 나이"
                type="number"
                value={draft.target?.minAge === undefined ? "" : String(draft.target.minAge)}
                onChange={(value) =>
                  edit({ target: { ...draft.target, minAge: value === "" ? undefined : Math.max(0, Math.floor(Number(value))) } })
                }
              />
              <Text
                label="지역 (쉼표로 구분)"
                value={(draft.target?.regions ?? []).join(",")}
                onChange={(value) => edit({ target: { ...draft.target, regions: value.split(",") } })}
                placeholder="예: 서울, 경기"
              />
            </div>
          </Section>

          <Section title="직접 할 일" hint="자동 입력으로 끝나지 않아 사용자가 직접 해야 하는 일 (팔로우, 이웃 추가 등)">
            <List<{ text: string; url: string }>
              items={tasks}
              onChange={(items) => edit({ tasks: items.map((task): Task => (task.url ? task : task.text)) })}
              make={() => ({ text: "", url: "" })}
              addLabel="할 일 더하기"
              itemLabel={(task, index) => `${index + 1}. ${task.text || "(비어 있음)"}`}
              render={(task, update) => (
                <>
                  <Text label="할 일" value={task.text} onChange={(text) => update({ ...task, text })} />
                  <Text label="들를 페이지 (선택)" type="url" mono value={task.url} onChange={(url) => update({ ...task, url })} />
                </>
              )}
            />
          </Section>

          <Section
            title="정답"
            hint="직접 응모할 때 앱이 이벤트 페이지 아래에 하나씩 보여 줘요. 주관식은 복사 버튼이 붙고, 객관식·OX는 고를 답만 보여 줘요."
          >
            <List<{ label: string; text: string; url: string; choice?: true }>
              items={(draft.answers ?? []).map((answer) => ({ ...answer, url: answer.url ?? "" }))}
              onChange={(answers) => edit({ answers })}
              make={() => ({ label: "", text: "", url: "" })}
              addLabel="정답 더하기"
              itemLabel={(answer, index) => `${index + 1}. ${answer.label || "(비어 있음)"}`}
              render={(answer, update) => (
                <>
                  <Text label="문항" value={answer.label} onChange={(label) => update({ ...answer, label })} />
                  <Area label="정답" rows={2} value={answer.text} onChange={(text) => update({ ...answer, text })} />
                  <Text label="적을 곳 주소 (선택)" type="url" mono value={answer.url} onChange={(url) => update({ ...answer, url })} />
                  <Check
                    label="객관식·OX (복사 없이 고를 답만 보여 주기)"
                    checked={!!answer.choice}
                    onChange={(choice) => update({ ...answer, choice: choice ? true : undefined })}
                  />
                </>
              )}
            />
          </Section>

          {draft.auto ? (
            <>
              <h3 className="mt-8 text-lg font-extrabold">자동 응모 설명서</h3>
              <p className="mt-1 text-sm text-sub">
                공고에 자동 참여 금지 문구가 없고, 본인인증이나 로그인이 없는 폼에만 만들어요. 저장하면 바로 사용자 기기에서 쓰이니,
                먼저 실제 폼에서 채우기만 시험해 보세요.
              </p>
              <AutoEditor auto={draft.auto} onChange={(auto) => edit({ auto })} />
              <button type="button" className="btn mt-4 text-stamp" onClick={() => edit({ auto: undefined })}>
                자동 응모 설명서 없애기
              </button>
            </>
          ) : (
            <Section title="자동 응모" hint="설명서가 없으면 사용자가 '직접 응모하기'로 응모해요.">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["naver", "네이버 폼으로 시작"],
                    ["google", "구글 폼으로 시작"],
                    ["other", "빈 설명서로 시작"],
                  ] as [FormKind, string][]
                ).map(([kind, label]) => (
                  <button key={kind} type="button" className="btn" onClick={() => edit({ auto: newAuto(kind) })}>
                    {label}
                  </button>
                ))}
              </div>
            </Section>
          )}
        </>
      )}

      <section className="unstick-while-typing sticky bottom-0 z-10 mt-6 rounded-xl border border-line bg-card p-4 shadow-lg" aria-live="polite">
        {problems.length > 0 ? (
          <div>
            <p className="font-bold text-stamp">저장하기 전에 고칠 곳 {problems.length}개</p>
            <ul className="mt-1 max-h-32 list-disc overflow-auto pl-5 text-sm">
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </div>
        ) : preview && preview.added.length + preview.updated.length > 0 ? (
          <p className="text-sm">
            {preview.added.length > 0
              ? "새 이벤트로 올라가요."
              : `바뀌는 칸: ${preview.updated[0].keys.join(", ")}`}
          </p>
        ) : (
          <p className="text-sm text-sub">{dirty ? "형식은 맞아요. 미리 보기로 바뀌는 칸을 확인하세요." : "바뀐 것이 없어요."}</p>
        )}
        {message && (
          <p role={message.error ? "alert" : "status"} className={`mt-2 text-sm font-semibold ${message.error ? "text-stamp" : "text-ok"}`}>
            {message.text}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn"
            disabled={busy || problems.length > 0 || tab === "json"}
            onClick={() => send(true)}
          >
            미리 보기
          </button>
          <button
            type="button"
            className="btn btn-primary disabled:opacity-50"
            disabled={busy || !preview || preview.added.length + preview.updated.length === 0 || problems.length > 0}
            onClick={() => send(false)}
          >
            올리기
          </button>
        </div>
      </section>
    </div>
  );
}
