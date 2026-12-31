"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ICON_CHECK, ICON_SYNC, SettingIcon } from "@/components/setting-row";
import { Sheet } from "@/components/sheet";
import { forgetOwner, logout, useAccount } from "@/lib/account";

/** 로그인과 탈퇴 결과는 주소의 해시로 돌아온다. */
const RESULTS: Record<string, { text: string; error?: boolean }> = {
  "#login": { text: "로그인했어요. 이제 휴대폰을 바꿔도 응모 기록이 그대로 남아요." },
  "#deleted": { text: "탈퇴했어요. 서버에 있던 정보를 모두 삭제했어요." },
  "#cancelled": { text: "카카오 로그인을 취소했어요." },
  "#mismatch": { text: "로그인한 계정과 다른 카카오 계정이라 탈퇴하지 않았어요.", error: true },
  "#unavailable": { text: "아직 로그인을 준비하고 있어요.", error: true },
  "#failed": { text: "로그인하지 못했어요. 잠시 뒤 다시 시도해 주세요.", error: true },
};

function subscribeHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

function Guest() {
  return (
    <>
      <div className="flex items-center gap-3.5">
        <SettingIcon tone="mark">{ICON_SYNC}</SettingIcon>
        <h2 className="text-lg leading-snug font-bold">로그인하면 휴대폰을 바꿔도 응모 기록이 그대로예요</h2>
      </div>
      <ul className="mt-4 grid gap-2 rounded-xl bg-ground px-4 py-3.5 text-[15px] leading-relaxed">
        <li className="flex gap-2">
          <Check />
          로그인하지 않아도 당첨각을 쓸 수 있어요.
        </li>
        <li className="flex gap-2">
          <Check />
          서버에는 카카오 회원번호와 참여 기록만 저장해요.
        </li>
        <li className="flex gap-2">
          <Check />
          이름·전화번호 같은 내 정보는 이 기기에만 남아요.
        </li>
      </ul>
      {/* 페이지 이동이 아니라 인증 시작 요청이므로 Link의 미리 불러오기를 쓰지 않는다. */}
      <a
        href="/api/auth/kakao"
        className="mt-5 flex h-[52px] items-center justify-center gap-2 rounded-xl bg-[#fee500] font-semibold text-black/85 hover:bg-[#f5dc00]"
      >
        <KakaoLogo />
        카카오 로그인
      </a>
      <p className="mt-3 text-[13px] leading-relaxed text-sub">
        만 14세 이상만 로그인할 수 있어요. 로그인하면{" "}
        <Link href="/privacy" className="link">
          개인정보처리방침
        </Link>
        에 따른 카카오 회원번호와 참여 기록 저장에 동의하게 돼요.
      </p>
    </>
  );
}

const KakaoLogo = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={(size * 19) / 20} viewBox="0 0 20 19" aria-hidden="true">
    <path fill="#000" d="M10 0C4.5 0 0 3.5 0 7.8c0 2.8 1.9 5.2 4.7 6.6l-1 3.7c-.1.4.3.7.6.5l4.4-2.9 1.3.1c5.5 0 10-3.5 10-7.9S15.5 0 10 0Z" />
  </svg>
);

const Check = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-[3px] size-[18px] shrink-0 text-ok" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    {ICON_CHECK}
  </svg>
);

function Member() {
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  return (
    <>
      <div className="flex items-center gap-3.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fee500]">
          <KakaoLogo size={20} />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold">카카오로 로그인했어요</h2>
          <p className="mt-0.5 text-sm text-sub">응모 기록이 자동으로 저장돼요.</p>
        </div>
      </div>
      <button
        type="button"
        className="btn mt-5 h-12 w-full"
        onClick={() => logout().catch(() => setError("로그아웃하지 못했어요. 다시 시도해 주세요."))}
      >
        로그아웃
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-stamp">
          {error}
        </p>
      )}
      <form ref={form} method="post" action="/api/account/delete" className="mt-5 border-t border-line/70 pt-4 text-center">
        <button type="button" className="link min-h-11 text-sm text-sub" onClick={() => setAsking(true)}>
          탈퇴하고 기록 삭제
        </button>
      </form>
      <Sheet open={asking} onClose={() => setAsking(false)} icon="🗑️" title="탈퇴할까요?">
        <p className="text-center leading-relaxed text-sub">
          서버의 참여 기록이 모두 삭제되고 되돌릴 수 없어요. 본인 확인을 위해 카카오 인증을 한 번 더 거쳐요.
        </p>
        <div className="mt-5 grid gap-2">
          <button
            type="button"
            className="btn h-12 border-stamp bg-stamp text-white hover:border-stamp"
            onClick={() => form.current?.submit()}
          >
            탈퇴하기
          </button>
          <button type="button" className="btn btn-primary h-12" onClick={() => setAsking(false)}>
            그만두기
          </button>
        </div>
      </Sheet>
    </>
  );
}

export function AccountPanel() {
  const { status, available } = useAccount();
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");
  const result = RESULTS[hash];

  useEffect(() => {
    if (hash === "#deleted") forgetOwner();
  }, [hash]);

  return (
    <>
      {result && (
        <p
          role="status"
          className={`mt-6 rounded-xl px-5 py-4 font-semibold ${result.error ? "bg-mark" : "bg-ok text-white"}`}
        >
          {result.text}
        </p>
      )}
      <section className="mt-4 rounded-2xl bg-card p-5 sm:p-7">
        {status === "loading" ? (
          <p className="py-2 text-sub">확인하는 중이에요.</p>
        ) : status === "member" ? (
          <Member />
        ) : available ? (
          <Guest />
        ) : (
          <div className="flex items-center gap-3.5">
            <SettingIcon>{ICON_SYNC}</SettingIcon>
            <div className="min-w-0">
              <h2 className="font-bold">지금은 로그인을 쓸 수 없어요</h2>
              <p className="mt-0.5 text-sm text-sub">참여 기록은 이 기기에 안전하게 남아 있어요.</p>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
