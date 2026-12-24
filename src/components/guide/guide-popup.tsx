"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MIN_APP_VERSION, useIsApp, useVersion, versionBelow } from "@/lib/extension";
import { startTour } from "./tour";
import { AutoArt, BulkArt, ConfirmArt, FamilyArt, ManualArt, ProfileArt, ResultArt, WelcomeArt } from "./guide-art";

/** 가이드를 본 적이 있는지. 앱을 처음 열 때 한 번만 자동으로 띄운다. */
export const GUIDE_SEEN_KEY = "dangcheomgak.guide-seen";
const OPEN_EVENT = "dangcheomgak:guide";

/** 어디서든 가이드 팝업을 연다(계정 화면의 '사용 가이드' 등). */
export const openGuide = () => window.dispatchEvent(new CustomEvent(OPEN_EVENT));

const SLIDES: { title: string; text: ReactNode; art: ReactNode }[] = [
  {
    title: "당첨각에 오신 것을 환영해요",
    text: "공공기관·지자체가 공개한 무료 이벤트를 한곳에 모아, 마감이 임박한 순서로 보여 드려요.",
    art: <WelcomeArt />,
  },
  {
    title: "내 정보를 먼저 등록해 주세요",
    text: "하단 메뉴의 '내 정보'에 이름과 휴대폰 번호를 한 번만 등록하면 응모 양식을 대신 작성해 드려요. 정보는 이 휴대폰에만 안전하게 보관돼요.",
    art: <ProfileArt />,
  },
  {
    title: "'자동 응모'는 한 번의 터치로",
    text: "'자동 응모' 표시가 있는 이벤트는 '자동 응모하기' 버튼 하나로 참여할 수 있어요.",
    art: <AutoArt />,
  },
  {
    title: "확인하고 동의하면 완료",
    text: "제출할 정보와 동의 내용을 확인한 뒤 진행하면, 입력부터 제출까지 당첨각이 대신해요. 광고 1번이면 5건까지 응모할 수 있어요. 양식이 변경된 경우에는 제출하지 않고 안전하게 멈춰요.",
    art: <ConfirmArt />,
  },
  {
    title: "여러 이벤트를 한 번에",
    text: "추가로 입력할 내용이 없는 자동 응모 이벤트는 목록 상단의 버튼으로 일괄 응모할 수 있어요.",
    art: <BulkArt />,
  },
  {
    title: "직접 응모도 간편하게",
    text: "자동 응모가 없는 이벤트는 '응모하러 가기'로 페이지를 열고 '내 정보 채우기'를 눌러 주세요. 정답은 화면 하단에 차례로 안내해 드리고, 제출 후 접수 안내가 확인되면 자동으로 기록돼요.",
    art: <ManualArt />,
  },
  {
    title: "가족과 함께 응모",
    text: "'내 정보'에 동의를 받은 가족을 추가하면, 가족 명의로도 응모하고 기록을 따로 관리할 수 있어요.",
    art: <FamilyArt />,
  },
  {
    title: "발표일까지 꼼꼼하게",
    text: "응모한 이벤트는 '응모 완료'에 모이고, 당첨 발표 달력과 새 이벤트 알림으로 중요한 일정을 놓치지 않도록 도와드려요.",
    art: <ResultArt />,
  },
];

/** 한 장씩 넘겨 보는 가이드. 팝업과 /guide 페이지가 같이 쓴다. */
export function GuideSlides({ onDone, doneLabel = "시작하기" }: { onDone?: () => void; doneLabel?: string }) {
  const isApp = useIsApp();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;
  const touch = useRef<number | null>(null);
  const go = (next: number) => setIndex(Math.min(SLIDES.length - 1, Math.max(0, next)));

  return (
    <div
      onTouchStart={(event) => (touch.current = event.touches[0].clientX)}
      onTouchEnd={(event) => {
        if (touch.current === null) return;
        const moved = event.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(moved) > 50) go(index + (moved < 0 ? 1 : -1));
      }}
    >
      <div key={index} className="motion-safe:animate-[guide-in_0.25s_ease-out]">
        {slide.art}
        <h2 className="mt-5 text-center text-xl font-extrabold tracking-tight" aria-live="polite">
          {slide.title}
        </h2>
        <p className="mt-2 min-h-[4.5rem] text-center leading-relaxed text-sub">{slide.text}</p>
      </div>

      <div className="mt-3 flex justify-center gap-1.5" role="group" aria-label="가이드 장">
        {SLIDES.map((item, i) => (
          <button
            key={item.title}
            type="button"
            aria-label={`${i + 1}번째: ${item.title}`}
            aria-current={i === index ? "step" : undefined}
            onClick={() => go(i)}
            className={`h-2 rounded-full transition-all ${i === index ? "w-5 bg-ink" : "w-2 bg-line"}`}
          />
        ))}
      </div>

      {/* 마지막 장: 앱에서는 첫 응모까지 화면을 옮겨 가며 안내하는 따라해보기를 권한다. */}
      {last && isApp && (
        <button
          type="button"
          className="btn btn-primary mt-5 h-12 w-full text-base"
          onClick={() => {
            onDone?.();
            startTour();
          }}
        >
          👆 따라하며 첫 응모하기
        </button>
      )}
      <div className={`${last && isApp ? "mt-2" : "mt-5"} grid grid-cols-2 gap-2`}>
        {index === 0 ? (
          onDone ? (
            <button type="button" className="btn" onClick={onDone}>
              건너뛰기
            </button>
          ) : (
            <span />
          )
        ) : (
          <button type="button" className="btn" onClick={() => go(index - 1)}>
            이전
          </button>
        )}
        {last ? (
          onDone ? (
            <button type="button" className={`btn ${isApp ? "" : "btn-primary"}`} onClick={onDone}>
              {isApp ? "둘러볼게요" : doneLabel}
            </button>
          ) : (
            <button type="button" className="btn" onClick={() => go(0)}>
              처음부터
            </button>
          )
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => go(index + 1)}>
            다음 ({index + 1}/{SLIDES.length})
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * 앱을 처음 열면 이벤트 목록 위에 가이드를 띄운다. 본 뒤에는 openGuide()로만 다시 연다.
 * 업데이트가 필요한 앱(AppUpdateGate가 덮는 경우)에서는 띄우지 않는다.
 */
export function GuidePopup() {
  const isApp = useIsApp();
  const version = useVersion();
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    const open = () => {
      setRound((n) => n + 1);
      dialog.current?.showModal();
    };
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  useEffect(() => {
    const blocked = version !== "" && versionBelow(version, MIN_APP_VERSION);
    if (!isApp || blocked || pathname !== "/") return;
    let seen = true;
    try {
      seen = localStorage.getItem(GUIDE_SEEN_KEY) !== null;
    } catch {}
    if (!seen && !dialog.current?.open) dialog.current?.showModal();
  }, [isApp, version, pathname]);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      aria-label="당첨각 사용 가이드"
      onClose={() => {
        try {
          localStorage.setItem(GUIDE_SEEN_KEY, String(Date.now()));
        } catch {}
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-card p-5 text-ink shadow-xl backdrop:bg-ink/50"
    >
      <div className="-mt-1 -mr-1 flex justify-end">
        <button type="button" className="btn min-h-9 border-0 px-2 text-sub" onClick={close} aria-label="가이드 닫기">
          ✕
        </button>
      </div>
      <GuideSlides key={round} onDone={close} />
    </dialog>
  );
}
