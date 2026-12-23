import { useEffect, useState } from "react";
import { REWARD_DAYS, rewardEndLabel } from "./reports";

/**
 * 이벤트 제보 보상(앱 0.8.5부터). 앱이 dangcheomgak:reporter에 dangcheomgak:reporter-state로 답한다.
 * reporter(무작위 제보 번호)는 이벤트 제보를 보낼 때(sending)만 받는다.
 */
type ReporterState = { reporter?: string; adFreeUntil: string | null };

/** 앱에 묻는다. 예전 앱이나 브라우저는 답하지 않아 wait 뒤 null */
export function askReporter(sending: boolean, wait = 1500): Promise<ReporterState | null> {
  return new Promise((resolve) => {
    const done = (state: ReporterState | null) => {
      clearTimeout(timer);
      window.removeEventListener("dangcheomgak:reporter-state", onState);
      resolve(state);
    };
    const onState = (event: Event) => done((event as CustomEvent<ReporterState>).detail);
    const timer = setTimeout(() => done(null), wait);
    window.addEventListener("dangcheomgak:reporter-state", onState);
    window.dispatchEvent(new CustomEvent("dangcheomgak:reporter", { detail: { sending } }));
  });
}

/** 보상을 받을 수 있는 앱인지와, 지금 광고 없이 쓰는 기간의 마지막 날("12월 26일(토)") */
export function useReward(isApp: boolean) {
  const [state, setState] = useState<{ supported: boolean; lastDay: string | null }>({ supported: false, lastDay: null });
  useEffect(() => {
    if (!isApp) return;
    // 앱이 보상을 새로 받으면(화면으로 돌아올 때 확인) 다시 알려 준다.
    const onState = (event: Event) => {
      const { adFreeUntil } = (event as CustomEvent<ReporterState>).detail;
      setState({ supported: true, lastDay: adFreeUntil ? rewardEndLabel(adFreeUntil) : null });
    };
    window.addEventListener("dangcheomgak:reporter-state", onState);
    window.dispatchEvent(new CustomEvent("dangcheomgak:reporter", { detail: { sending: false } }));
    return () => window.removeEventListener("dangcheomgak:reporter-state", onState);
  }, [isApp]);
  return state;
}

export const REWARD_OFFER = `등록되면 ${REWARD_DAYS}일 동안 광고 없이 응모해요`;
