"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { forgetOwner, logout, useAccount } from "@/lib/account";

/** 로그인과 탈퇴 결과는 주소의 해시로 돌아온다. */
const RESULTS: Record<string, { text: string; error?: boolean }> = {
  "#login": { text: "로그인했어요. 이제 다른 기기에서도 참여 기록을 볼 수 있어요." },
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
      <h2 className="text-lg font-bold">로그인하면 참여 기록이 모든 기기에 이어져요</h2>
      <p className="mt-1 text-sub">
        로그인하지 않아도 당첨각을 쓸 수 있어요. 서버에는 카카오 회원번호와 참여 기록만 저장하고, 이름과 전화번호 같은
        내 정보는 지금처럼 이 브라우저에만 남아요.
      </p>
      {/* 페이지 이동이 아니라 인증 시작 요청이므로 Link의 미리 불러오기를 쓰지 않는다. */}
      <a
        href="/api/auth/kakao"
        className="mt-6 flex h-[52px] items-center justify-center gap-2 rounded-xl bg-[#fee500] font-semibold text-black/85 hover:bg-[#f5dc00]"
      >
        <svg width="20" height="19" viewBox="0 0 20 19" aria-hidden="true">
          <path
            fill="#000"
            d="M10 0C4.5 0 0 3.5 0 7.8c0 2.8 1.9 5.2 4.7 6.6l-1 3.7c-.1.4.3.7.6.5l4.4-2.9 1.3.1c5.5 0 10-3.5 10-7.9S15.5 0 10 0Z"
          />
        </svg>
        카카오 로그인
      </a>
      <p className="mt-3 text-sm text-sub">
        만 14세 이상만 로그인할 수 있어요. 로그인하면{" "}
        <Link href="/privacy" className="link">
          개인정보처리방침
        </Link>
        에 따른 카카오 회원번호와 참여 기록 저장에 동의하게 돼요.
      </p>
    </>
  );
}

function Member() {
  const [error, setError] = useState("");
  return (
    <>
      <h2 className="text-lg font-bold">카카오로 로그인했어요</h2>
      <p className="mt-1 text-sub">응모함, 당첨, 미당첨 기록이 자동으로 저장돼요.</p>
      <button
        type="button"
        className="btn mt-6"
        onClick={() => logout().catch(() => setError("로그아웃하지 못했어요. 다시 시도해 주세요."))}
      >
        로그아웃
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-stamp">
          {error}
        </p>
      )}
      <form
        method="post"
        action="/api/account/delete"
        className="mt-8 border-t border-line pt-5"
        onSubmit={(event) => {
          if (!window.confirm("탈퇴하면 서버의 참여 기록이 모두 삭제되고 되돌릴 수 없어요. 계속할까요?")) {
            event.preventDefault();
          }
        }}
      >
        <p className="text-sm text-sub">탈퇴하려면 본인 확인을 위해 카카오 인증을 한 번 더 거쳐요.</p>
        <button type="submit" className="link min-h-11 text-sm text-sub">
          탈퇴하고 기록 삭제
        </button>
      </form>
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
      <section className="mt-4 rounded-2xl bg-card p-5 sm:p-8">
        {status === "loading" ? (
          <p className="text-sub">확인하는 중이에요.</p>
        ) : status === "member" ? (
          <Member />
        ) : available ? (
          <Guest />
        ) : (
          <p>지금은 로그인을 쓸 수 없어요. 참여 기록은 이 브라우저에 안전하게 남아 있어요.</p>
        )}
      </section>
    </>
  );
}
