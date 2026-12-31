"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ICON_KEY, SettingRow } from "@/components/setting-row";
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
 * 지인 테스터용 코드. 앱 안에서만, 앱이 상태를 알려 준 뒤에 보인다(예전 앱은 답하지 않아 안 보인다). 코드 확인은 앱이 서버에 묻고, 결과만 dangcheomgak:tester-state로 받는다.
 * 코드는 이 화면에 남기지 않는다.
 */
export function TesterCode() {
  const isApp = useIsApp();
  const [state, setState] = useState<State | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isApp) return;
    const onState = (event: Event) => {
      setState((event as CustomEvent<State>).detail);
      setWaiting(false);
    };
    window.addEventListener("dangcheomgak:tester-state", onState);
    window.dispatchEvent(new CustomEvent("dangcheomgak:tester"));
    return () => {
      window.removeEventListener("dangcheomgak:tester-state", onState);
    };
  }, [isApp]);

  // 확인 중이거나 예전 앱이라 답이 없으면 줄을 보이지 않는다.
  if (!isApp || state === null) return null;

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

  const message = MESSAGES[state.result];
  return (
    <SettingRow
      icon={ICON_KEY}
      title="테스터 코드"
      text={state.active ? "코드가 등록돼 광고 없이 쓰고 있어요." : "받은 코드가 있으면 넣어 주세요."}
      action={
        state.active ? (
          <button type="button" className="btn h-10 min-h-0 shrink-0 px-4 text-[15px]" disabled={waiting} onClick={() => send("")}>
            지우기
          </button>
        ) : (
          !open && (
            <button type="button" className="btn h-10 min-h-0 shrink-0 px-4 text-[15px]" onClick={() => setOpen(true)}>
              입력
            </button>
          )
        )
      }
    >
      {!state.active && open && (
        <form className="mt-3 flex gap-2" onSubmit={onSubmit}>
          <input
            className="field h-12 flex-1"
            name="code"
            aria-label="테스터 코드"
            placeholder="받은 코드를 넣어 주세요"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            maxLength={100}
            autoFocus
            data-autofocus
          />
          <button type="submit" className="btn btn-primary h-12" disabled={waiting}>
            {waiting ? "확인 중" : "확인"}
          </button>
        </form>
      )}
      {message && (
        <p role="status" className={`mt-2.5 text-sm ${state.result === "ok" ? "font-semibold text-ok" : "text-sub"}`}>
          {message}
        </p>
      )}
    </SettingRow>
  );
}
