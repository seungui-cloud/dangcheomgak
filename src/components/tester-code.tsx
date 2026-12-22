"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useIsApp } from "@/lib/extension";

type State = { active: boolean; result: "state" | "ok" | "wrong" | "offline" | "cleared" };

const MESSAGES: Record<State["result"], string> = {
  state: "",
  ok: "확인됐어요. 이제 광고 없이 응모할 수 있어요.",
  wrong: "코드가 맞지 않아요.",
  offline: "확인하지 못했어요. 인터넷 연결을 확인해 주세요.",
  cleared: "코드를 지웠어요. 다시 광고가 나와요.",
};

/**
 * 지인 테스터용 코드. 앱 안에서만 보인다. 코드 확인은 앱이 서버에 묻고, 결과만 dangcheomgak:tester-state로 받는다.
 * 코드는 이 화면에 남기지 않는다.
 */
export function TesterCode() {
  const isApp = useIsApp();
  const [state, setState] = useState<State | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    if (!isApp) return;
    // 예전 앱은 답하지 않는다.
    const timer = setTimeout(() => setUnsupported(true), 3000);
    const onState = (event: Event) => {
      clearTimeout(timer);
      setState((event as CustomEvent<State>).detail);
      setWaiting(false);
    };
    window.addEventListener("dangcheomgak:tester-state", onState);
    window.dispatchEvent(new CustomEvent("dangcheomgak:tester"));
    return () => {
      clearTimeout(timer);
      window.removeEventListener("dangcheomgak:tester-state", onState);
    };
  }, [isApp]);

  if (!isApp) return null;

  const send = (code: string) => {
    setWaiting(true);
    window.dispatchEvent(new CustomEvent("dangcheomgak:tester", { detail: { code } }));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("code") as HTMLInputElement;
    const code = input.value.trim();
    input.value = "";
    if (code) send(code);
  };

  return (
    <section className="mt-4 rounded-2xl bg-card p-5 sm:p-8">
      <h2 className="text-lg font-bold">테스터 코드</h2>
      {state === null ? (
        <p className="mt-1 text-sub">{unsupported ? "앱을 업데이트하면 쓸 수 있어요." : "확인하는 중이에요."}</p>
      ) : state.active ? (
        <>
          <p className="mt-1 text-sub">테스터로 등록돼 광고 없이 쓰고 있어요.</p>
          <button type="button" className="link mt-3 min-h-11 text-sm text-sub" disabled={waiting} onClick={() => send("")}>
            코드 지우기
          </button>
        </>
      ) : (
        <form className="mt-3 flex gap-2" onSubmit={onSubmit}>
          <input
            className="field flex-1"
            name="code"
            aria-label="테스터 코드"
            placeholder="받은 코드를 넣어 주세요"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            maxLength={100}
          />
          <button type="submit" className="btn" disabled={waiting}>
            {waiting ? "확인 중" : "확인"}
          </button>
        </form>
      )}
      {state && MESSAGES[state.result] && (
        <p role="status" className="mt-2 text-sm text-sub">
          {MESSAGES[state.result]}
        </p>
      )}
    </section>
  );
}
