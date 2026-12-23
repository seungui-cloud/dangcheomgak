"use client";

import { useEffect, useState } from "react";
import { EVENT_PROBLEMS, sendReport } from "@/lib/reports";
import { askReporter, REWARD_OFFER, useReward } from "@/lib/reward";
import { useIsApp } from "@/lib/extension";
import type { CatalogEvent } from "@/lib/types";
import { Sheet } from "./sheet";

type State = { step: "pick" | "write" | "sending" | "sent"; error?: string; note?: string };

/** 보낸 뒤 고맙다고 하고 잠시 뒤 저절로 닫는다. */
function useAutoClose(state: State, close: () => void) {
  useEffect(() => {
    if (state.step !== "sent") return;
    const timer = setTimeout(close, 1800);
    return () => clearTimeout(timer);
  }, [state.step, close]);
}

function Sent({ text }: { text: string }) {
  return (
    <p role="status" className="rounded-2xl bg-[#dff3e4] px-4 py-4 text-center font-semibold text-ok">
      {text}
    </p>
  );
}

/** 이벤트 상세 아래: 문제 하나를 누르면 바로 제보된다. '다른 문제'만 글을 적는다. */
export function ReportEventProblem({ event }: { event: CatalogEvent }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<State>({ step: "pick" });
  const [body, setBody] = useState("");
  const close = () => setOpen(false);
  useAutoClose(state, close);

  async function send(reason: string, text?: string) {
    setState({ step: "sending" });
    const result = await sendReport({ kind: "event-problem", eventId: event.id, reason, body: text });
    setState(result.ok ? { step: "sent" } : { step: reason === "other" ? "write" : "pick", error: result.error });
  }

  return (
    <>
      <button
        type="button"
        className="mx-auto mt-4 flex min-h-11 items-center gap-1.5 px-3 text-sm text-sub"
        onClick={() => {
          setState({ step: "pick" });
          setBody("");
          setOpen(true);
        }}
      >
        <span aria-hidden>🚩</span> 이 이벤트에 문제가 있어요
      </button>
      <Sheet open={open} onClose={close} icon="🚩" title="어떤 문제가 있나요?">
        {state.step === "sent" ? (
          <Sent text="제보 고마워요! 확인해서 고칠게요." />
        ) : state.step === "write" ? (
          <form
            onSubmit={(submit) => {
              submit.preventDefault();
              send("other", body);
            }}
          >
            <textarea
              autoFocus
              required
              maxLength={1000}
              value={body}
              onChange={(change) => setBody(change.target.value)}
              placeholder="어떤 문제인지 짧게 적어 주세요"
              className="field h-28 w-full resize-none"
            />
            {state.error && <p className="mt-2 text-sm font-semibold text-stamp">{state.error}</p>}
            <button type="submit" className="btn btn-primary mt-3 h-12 w-full">
              보내기
            </button>
          </form>
        ) : (
          <>
            <p className="-mt-2 mb-4 text-center text-sm text-sub">누르면 바로 보내져요.</p>
            <div className="grid grid-cols-2 gap-2">
              {EVENT_PROBLEMS.map(({ id, emoji, label }) => (
                <button
                  key={id}
                  type="button"
                  disabled={state.step === "sending"}
                  onClick={() => (id === "other" ? setState({ step: "write" }) : send(id))}
                  className="flex min-h-14 items-center gap-2 rounded-2xl bg-ground px-3.5 text-left text-[15px] font-semibold active:scale-[0.98] disabled:opacity-50"
                >
                  <span aria-hidden className="text-xl">
                    {emoji}
                  </span>
                  {label}
                </button>
              ))}
            </div>
            {state.error && <p className="mt-3 text-center text-sm font-semibold text-stamp">{state.error}</p>}
          </>
        )}
      </Sheet>
    </>
  );
}

/**
 * 목록 맨 아래: 새 이벤트 제보. 주소만 붙여 넣고 보낸다.
 * 앱의 '공유하기'로 들어오면(/?share=주소) 주소가 채워진 채로 열린다.
 */
export function SubmitEvent() {
  const reward = useReward(useIsApp());
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [state, setState] = useState<State>({ step: "pick" });
  const close = () => setOpen(false);
  useAutoClose(state, close);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get("share");
    if (!shared) return;
    // 공유로 들어온 주소는 한 번만 쓴다. 새로 고침해도 다시 열리지 않게 주소창에서 지운다.
    params.delete("share");
    history.replaceState(null, "", `${window.location.pathname}${params.size ? `?${params}` : ""}`);
    // 처음 한 번 공유받은 주소로 연다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(shared);
    setState({ step: "pick" });
    setOpen(true);
  }, []);

  async function send() {
    setState({ step: "sending" });
    // 보상을 받을 수 있는 앱이면 무작위 제보 번호를 함께 보낸다.
    const reporter = reward.supported ? (await askReporter(true))?.reporter : undefined;
    const result = await sendReport({ kind: "event-submit", url, reporter });
    if (!result.ok) return setState({ step: "pick", error: result.error });
    setState(result.duplicate ? { step: "pick", note: `이미 있는 이벤트예요: ${result.duplicate}` } : { step: "sent" });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setUrl("");
          setState({ step: "pick" });
          setOpen(true);
        }}
        className="mt-6 flex w-full items-center gap-3 rounded-2xl border border-dashed border-[#aab1c6] px-4 py-3.5 text-left"
      >
        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-xl">
          📮
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">찾는 이벤트가 없나요?</span>
          <span className="block text-sm text-sub">
            {reward.supported ? `🎁 ${REWARD_OFFER}` : "주소만 보내 주시면 등록해 둘게요"}
          </span>
        </span>
        <span aria-hidden className="text-sub">
          ›
        </span>
      </button>
      <Sheet open={open} onClose={close} icon="📮" title="이벤트 제보하기">
        {state.step === "sent" ? (
          <Sent text={reward.supported ? "제보 고마워요! 등록되면 앱으로 알려 드릴게요. 🎁" : "제보 고마워요! 확인해서 올려 둘게요."} />
        ) : (
          <form
            onSubmit={(submit) => {
              submit.preventDefault();
              send();
            }}
          >
            <p className="-mt-2 mb-4 text-center text-sm text-sub">
              이벤트 페이지 주소를 붙여 넣어 주세요.
              {reward.supported && (
                <>
                  <br />🎁 {REWARD_OFFER}.
                </>
              )}
            </p>
            <input
              type="url"
              inputMode="url"
              required
              autoFocus={!url}
              value={url}
              onChange={(change) => setUrl(change.target.value)}
              placeholder="https://"
              className="field h-12 w-full"
            />
            {state.note && <p className="mt-2 text-sm font-semibold text-ok">{state.note}</p>}
            {state.error && <p className="mt-2 text-sm font-semibold text-stamp">{state.error}</p>}
            <button type="submit" disabled={state.step === "sending"} className="btn btn-primary mt-3 h-12 w-full">
              보내기
            </button>
          </form>
        )}
      </Sheet>
    </>
  );
}
