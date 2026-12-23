"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

/**
 * 따라해보기: 첫 응모까지 화면을 옮겨 가며 누를 곳을 밝혀 준다.
 * 내 정보(이름 → 휴대폰 → 저장) → 이벤트 목록에서 자동 응모 이벤트 → '자동 응모하기'까지.
 * 진행 단계는 sessionStorage에 두어 화면을 옮겨도 이어지고, 앱을 다시 열면 끝난다.
 * 밝힌 곳 밖은 어둡게 덮어 누를 수 없게 하고, 밝힌 곳은 그대로 쓸 수 있다.
 */

const KEY = "dangcheomgak.tour";
const CHANGE = "dangcheomgak:tour";
/** 내 정보 화면이 저장에 성공하면 보내는 이벤트(profile-form.tsx) */
export const PROFILE_SAVED = "dangcheomgak:profile-saved";

type StepId = "name" | "phone" | "save" | "pick" | "apply";
type Step = {
  path: (pathname: string) => boolean;
  home: string;
  target: string;
  title: string;
  text: string;
  /** 칸을 채워야 '다음'을 누를 수 있다. 없으면 밝힌 곳을 눌러야 넘어간다. */
  filled?: (value: string) => boolean;
};

const STEPS: Record<StepId, Step> = {
  name: {
    path: (p) => p === "/profile",
    home: "/profile",
    target: "#name",
    title: "이름을 입력해 주세요",
    text: "경품을 받을 분의 이름이에요. 응모 양식에 그대로 들어가요.",
    filled: (value) => value.trim().length > 0,
  },
  phone: {
    path: (p) => p === "/profile",
    home: "/profile",
    target: "#phone",
    title: "휴대폰 번호를 입력해 주세요",
    text: "당첨 연락을 받을 번호예요. 숫자만 입력하면 자동으로 정리돼요.",
    filled: (value) => value.replace(/\D/g, "").length >= 10,
  },
  save: {
    path: (p) => p === "/profile",
    home: "/profile",
    target: "form button[type=submit]",
    title: "'저장'을 눌러 주세요",
    text: "내 정보는 이 휴대폰에만 안전하게 보관돼요.",
  },
  pick: {
    path: (p) => p === "/",
    home: "/",
    target: "[data-tour=auto-event]",
    title: "이벤트를 골라 주세요",
    text: "'자동 응모' 표시가 있는 이벤트는 버튼 하나로 응모할 수 있어요.",
  },
  apply: {
    path: (p) => p.startsWith("/events/"),
    home: "/",
    target: "[data-tour=auto-apply]",
    title: "'자동 응모하기'를 눌러 주세요",
    text: "확인 화면에서 보낼 정보와 동의 내용을 확인하고 '동의하고 응모하기'를 누르면 첫 응모가 완료돼요.",
  },
};
const ORDER: StepId[] = ["name", "phone", "save", "pick", "apply"];

function readStep(): StepId | null {
  try {
    const value = sessionStorage.getItem(KEY);
    return value && value in STEPS ? (value as StepId) : null;
  } catch {
    return null;
  }
}

function writeStep(step: StepId | null) {
  try {
    if (step) sessionStorage.setItem(KEY, step);
    else sessionStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new CustomEvent(CHANGE));
}

const subscribe = (listener: () => void) => {
  window.addEventListener(CHANGE, listener);
  return () => window.removeEventListener(CHANGE, listener);
};

/** 따라해보기를 처음부터 시작한다. */
export const startTour = () => writeStep("name");

type Box = { top: number; left: number; width: number; height: number };

/** 밝힐 요소의 위치를 화면이 바뀔 때마다 따라간다. */
function useTargetBox(selector: string | null) {
  const [box, setBox] = useState<Box | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    if (!selector) return;
    let frame = 0;
    let scrolled = false;
    const started = Date.now();
    const tick = () => {
      const element = document.querySelector<HTMLElement>(selector);
      const rect = element?.getClientRects().length ? element.getBoundingClientRect() : null;
      if (element && rect) {
        if (!scrolled) {
          scrolled = true;
          element.scrollIntoView({ block: "center", behavior: "smooth" });
        }
        setBox((old) =>
          old && old.top === rect.top && old.left === rect.left && old.width === rect.width && old.height === rect.height
            ? old
            : { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
        );
        setMissing(false);
      } else {
        setBox(null);
        setMissing(Date.now() - started > 3000);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      setBox(null);
      setMissing(false);
    };
  }, [selector]);
  return { box, missing };
}

export function Tour() {
  const step = useSyncExternalStore(subscribe, readStep, () => null);
  const pathname = usePathname();
  const router = useRouter();
  const current = step ? STEPS[step] : null;
  const here = current ? current.path(pathname) : false;
  const { box, missing } = useTargetBox(current && here ? current.target : null);
  const [value, setValue] = useState("");

  const go = useCallback(
    (next: StepId | null) => {
      writeStep(next);
      if (next && !STEPS[next].path(location.pathname)) router.push(STEPS[next].home);
    },
    [router],
  );

  // 시작하면 첫 화면으로 데려간다.
  useEffect(() => {
    if (step === "name" && pathname !== "/profile") router.push("/profile");
    // 시작할 때 한 번만 옮긴다. 도중에 다른 화면으로 가면 '이어서 하기'를 보여 준다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // 칸을 채우는 단계: 입력값을 읽어 '다음'을 켠다.
  useEffect(() => {
    if (!current?.filled || !here) return;
    const input = document.querySelector<HTMLInputElement>(current.target);
    const read = () => setValue(input?.value ?? "");
    read();
    input?.addEventListener("input", read);
    return () => input?.removeEventListener("input", read);
  }, [current, here, box !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  // 저장, 이벤트 고르기, 자동 응모 누르기는 사용자의 동작으로 넘어간다.
  useEffect(() => {
    if (step !== "save") return;
    const saved = () => go("pick");
    window.addEventListener(PROFILE_SAVED, saved);
    return () => window.removeEventListener(PROFILE_SAVED, saved);
  }, [step, go]);
  useEffect(() => {
    if (step === "pick" && pathname.startsWith("/events/")) writeStep("apply");
  }, [step, pathname]);
  useEffect(() => {
    if (step !== "apply" || !here) return;
    const clicked = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest(STEPS.apply.target)) writeStep(null);
    };
    document.addEventListener("click", clicked, true);
    return () => document.removeEventListener("click", clicked, true);
  }, [step, here]);

  if (!step || !current) return null;
  const number = ORDER.indexOf(step) + 1;

  if (!here)
    return (
      <div className="fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md items-center gap-2 rounded-xl bg-ink p-3 text-sm text-white shadow-xl">
        <span className="flex-1">따라해보기를 멈췄어요.</span>
        <button type="button" className="btn min-h-9 px-3 text-sm text-ink" onClick={() => go(step)}>
          이어서 하기
        </button>
        <button type="button" className="min-h-9 px-2 text-white/80" onClick={() => writeStep(null)}>
          그만하기
        </button>
      </div>
    );

  const pad = 6;
  const hole = box && {
    top: box.top - pad,
    left: box.left - pad,
    right: box.left + box.width + pad,
    bottom: box.top + box.height + pad,
  };
  // 글자를 입력하는 단계는 키보드가 아래를 가리므로 말풍선을 위에 둔다(위에 자리가 없을 때만 아래).
  const below = hole ? (current.filled ? hole.top < 190 : hole.bottom < window.innerHeight * 0.55) : true;
  const canNext = current.filled ? current.filled(value) : false;
  const shade = "fixed z-40 bg-ink/60";

  return (
    <>
      {hole ? (
        <>
          {/* 밝힌 곳 둘레만 덮어, 밝힌 곳은 그대로 누르고 입력할 수 있다. */}
          <div className={`${shade} inset-x-0 top-0`} style={{ height: Math.max(0, hole.top) }} />
          <div className={`${shade} inset-x-0 bottom-0`} style={{ top: hole.bottom }} />
          <div className={shade} style={{ top: hole.top, height: hole.bottom - hole.top, left: 0, width: Math.max(0, hole.left) }} />
          <div className={`${shade} right-0`} style={{ top: hole.top, height: hole.bottom - hole.top, left: hole.right }} />
          <div
            className="pointer-events-none fixed z-40 rounded-xl ring-3 ring-mark motion-safe:animate-pulse"
            style={{ top: hole.top, left: hole.left, width: hole.right - hole.left, height: hole.bottom - hole.top }}
          />
        </>
      ) : (
        <div className={`${shade} inset-0`} />
      )}
      <div
        role="dialog"
        aria-label="따라해보기"
        className="fixed inset-x-4 z-50 mx-auto max-w-md rounded-2xl bg-card p-4 shadow-xl"
        style={hole ? (below ? { top: hole.bottom + 12 } : { bottom: window.innerHeight - hole.top + 12 }) : { top: "35%" }}
      >
        <p className="text-xs font-bold text-stamp">
          따라해보기 {number}/{ORDER.length}
        </p>
        {missing && !box ? (
          <>
            <p className="mt-1 font-bold">{step === "pick" ? "지금은 자동 응모 이벤트가 없어요" : "이 화면에서는 자동 응모를 할 수 없어요"}</p>
            <p className="mt-1 text-sm leading-relaxed text-sub">
              새 이벤트가 올라오면 알려 드릴게요. 그동안 직접 응모로도 참여할 수 있어요.
            </p>
          </>
        ) : (
          <>
            <p className="mt-1 font-bold">{current.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-sub">{current.text}</p>
          </>
        )}
        <div className="mt-3 flex items-center justify-between gap-2">
          <button type="button" className="link min-h-10 text-sm text-sub" onClick={() => writeStep(null)}>
            {missing && !box ? "마치기" : "그만하기"}
          </button>
          {current.filled && (
            <button
              type="button"
              className="btn btn-primary min-h-10 px-5 disabled:opacity-40"
              disabled={!canNext}
              onClick={() => go(ORDER[ORDER.indexOf(step) + 1])}
            >
              다음
            </button>
          )}
        </div>
      </div>
    </>
  );
}
