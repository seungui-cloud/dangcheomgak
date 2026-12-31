"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Sheet } from "@/components/sheet";
import { useIsApp } from "@/lib/extension";
import { useProfile } from "@/lib/store";
import {
  applyTransfer,
  copyText,
  isSiteApk,
  makeTransferCode,
  moveToPlay,
  readTransferCode,
  type TransferPreview,
} from "@/lib/transfer";

const subscribeNothing = () => () => {};
/** 사이트에서 받은 APK(1.0.1부터)인지. 서버 렌더링과 첫 그림에서는 false */
export const useIsSiteApk = () => useSyncExternalStore(subscribeNothing, isSiteApk, () => false);

/** 'Play 버전으로 옮겨 주세요'를 '나중에'로 미룬 시각 */
const SNOOZE_KEY = "dangcheomgak.move-snoozed";
const SNOOZE_MS = 3 * 24 * 60 * 60 * 1000;
const subscribeStorage = (listener: () => void) => {
  window.addEventListener("storage", listener);
  window.addEventListener("dangcheomgak:move-snoozed", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("dangcheomgak:move-snoozed", listener);
  };
};
const readSnoozed = () => Number(localStorage.getItem(SNOOZE_KEY) ?? 0) > Date.now() - SNOOZE_MS;

/**
 * 사이트 APK에만 보이는 안내 카드: Play 스토어 버전으로 옮겨 달라고 한다.
 * 서명 키가 달라 Play 판으로 덮어 설치되지 않으므로, 옮기기 코드를 복사하고 지운 뒤 Play에서 새로 받아야 한다.
 */
export function MoveToPlayNotice() {
  const siteApk = useIsSiteApk();
  const snoozed = useSyncExternalStore(subscribeStorage, readSnoozed, () => true);
  const pathname = usePathname();
  if (!siteApk || snoozed || pathname === "/move") return null;
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-4">
      <div className="rounded-2xl bg-[#FFE08A] p-4 text-ink sm:p-5">
        <p className="font-bold">Play 스토어 버전으로 이관해요</p>
        <p className="mt-1 text-[15px] leading-relaxed">
          사이트에서 받은 앱은 Play 스토어 버전으로 옮겨 주세요. 내 정보, 함께 응모할 사람, 응모 기록을 옮기기 코드로 그대로 가져갈 수 있어요.
        </p>
        <div className="mt-3 flex gap-2">
          <Link href="/move" className="btn btn-primary h-11 min-h-0 flex-1">
            옮기는 방법 보기
          </Link>
          <button
            type="button"
            className="btn h-11 min-h-0 border-transparent bg-white/60"
            onClick={() => {
              localStorage.setItem(SNOOZE_KEY, String(Date.now()));
              window.dispatchEvent(new Event("dangcheomgak:move-snoozed"));
            }}
          >
            나중에
          </button>
        </div>
      </div>
    </div>
  );
}

/** '내 정보(홍길동), 함께 응모할 사람 1명, 응모 기록 91건' */
const summarize = ({ name, bundle, companions, records }: TransferPreview) =>
  [
    bundle.profile ? `내 정보(${name || "이름 없음"})` : "",
    companions > 0 ? `함께 응모할 사람 ${companions}명` : "",
    `응모 기록 ${records}건`,
  ]
    .filter(Boolean)
    .join(", ");

/** 옮기기 코드에 무엇이 들어가고 무엇이 안 들어가는지 */
export function WhatMoves() {
  return (
    <div className="rounded-xl bg-ground px-4 py-3.5 text-[15px] leading-relaxed">
      <p className="font-bold">옮겨지는 것</p>
      <ul className="mt-1 grid gap-0.5 text-sub">
        <li>· 내 정보: 이름, 휴대폰 번호(다른 번호 포함), 이메일, 생년월일, 성별, 주소, 인스타그램·유튜브 계정</li>
        <li>· 함께 응모할 사람: 등록한 사람 모두와 그 정보</li>
        <li>· 응모 기록: 응모함·당첨·미당첨 표시</li>
      </ul>
      <p className="mt-3 font-bold">옮겨지지 않는 것 (새 앱에서 다시 해 주세요)</p>
      <p className="mt-1 text-sub">카카오 로그인, 계정 화면에 넣은 코드, 광고로 받은 남은 자동 응모 횟수</p>
    </div>
  );
}

/** 옮기기 코드를 복사하는 버튼. 복사가 안 되는 휴대폰이면 코드를 보여 주고 직접 복사하게 한다. */
function CopyCode({ onCopied }: { onCopied?: () => void }) {
  const [state, setState] = useState<"idle" | "empty" | { copied: string } | { manual: string }>("idle");
  return (
    <div>
      <button
        type="button"
        className="btn btn-primary h-12 w-full"
        onClick={async () => {
          const code = makeTransferCode();
          if (!code) return setState("empty");
          const preview = readTransferCode(code);
          if (await copyText(code)) {
            setState({ copied: preview ? summarize(preview) : "" });
            onCopied?.();
          } else setState({ manual: code });
        }}
      >
        옮기기 코드 복사
      </button>
      {typeof state === "object" && "copied" in state && (
        <p className="mt-2 text-sm font-semibold text-ink">
          복사했어요{state.copied && `: ${state.copied}`}. 새 앱의 내 정보 화면에서 붙여 넣어 주세요.
        </p>
      )}
      {state === "empty" && <p className="mt-2 text-sm text-sub">옮길 내 정보나 응모 기록이 없어요.</p>}
      {typeof state === "object" && "manual" in state && (
        <div className="mt-2">
          <p className="text-sm text-sub">자동으로 복사하지 못했어요. 아래 코드를 길게 눌러 전체 선택한 뒤 복사해 주세요.</p>
          <textarea
            readOnly
            value={state.manual}
            rows={3}
            onFocus={({ target }) => {
              target.select();
              onCopied?.();
            }}
            className="field mt-1.5 h-auto py-3 font-mono text-xs break-all"
          />
        </div>
      )}
      <p className="mt-2 text-sm text-sub">코드에는 이름·연락처가 들어 있어요. 다른 사람에게 보내지 마세요.</p>
    </div>
  );
}

/** 붙여 넣은 옮기기 코드를 확인하고, 지금 정보가 있으면 한 번 더 물은 뒤 저장한다. */
function PasteCode() {
  const profile = useProfile();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<TransferPreview | null>(null);
  const [done, setDone] = useState("");

  const save = (value: TransferPreview) => {
    applyTransfer(value);
    setPreview(null);
    setText("");
    setDone(summarize(value));
  };

  return (
    <div>
      <textarea
        value={text}
        rows={3}
        placeholder="여기를 길게 눌러 붙여넣기"
        aria-label="옮기기 코드"
        aria-invalid={error ? true : undefined}
        onChange={({ target }) => {
          setText(target.value);
          setError("");
          setDone("");
        }}
        className="field h-auto py-3 text-sm break-all"
      />
      {error && <p className="mt-1.5 text-sm font-semibold text-stamp">{error}</p>}
      {done && <p className="mt-1.5 text-sm font-semibold text-ink">옮겨 왔어요: {done}. 내 정보 화면에서 확인해 보세요.</p>}
      <button
        type="button"
        className="btn mt-2 h-12 w-full"
        onClick={() => {
          const value = readTransferCode(text);
          if (!value) return setError("옮기기 코드가 아니에요. 복사한 코드 전체를 붙여 넣어 주세요.");
          // 지금 이 앱에 내 정보가 있으면 바꿔도 되는지 묻는다.
          if (profile && value.bundle.profile) setPreview(value);
          else save(value);
        }}
      >
        가져오기
      </button>
      <Sheet open={preview !== null} onClose={() => setPreview(null)} icon="📦" title="지금 정보를 바꿀까요?">
        {preview && (
          <>
            <p className="text-center leading-relaxed text-sub">
              이 앱에 저장된 내 정보({profile?.name})를 옮겨 온 정보({preview.name || "이름 없음"})로 바꿔요. 함께 응모할 사람{" "}
              {preview.companions}명과 응모 기록 {preview.records}건도 가져와요.
            </p>
            <div className="mt-5 grid gap-2">
              <button type="button" className="btn btn-primary h-12" onClick={() => save(preview)}>
                바꾸기
              </button>
              <button type="button" className="btn h-12" onClick={() => setPreview(null)}>
                그만두기
              </button>
            </div>
          </>
        )}
      </Sheet>
    </div>
  );
}

/**
 * 내 정보 화면 아래: 다른 앱·휴대폰으로 옮기기. 앱 안에서만 보인다.
 * 내 정보가 아직 없으면(새로 설치한 Play 판 등) 붙여넣기를 먼저 보여 준다.
 */
export function TransferPanel() {
  const isApp = useIsApp();
  const profile = useProfile();
  if (!isApp || profile === undefined) return null;
  const copy = (
    <div key="copy">
      <h3 className="font-bold">이 앱의 정보 보내기</h3>
      <p className="mt-0.5 mb-3 text-sm text-sub">내 정보, 함께 응모할 사람, 응모 기록을 코드 하나로 복사해요.</p>
      <CopyCode />
    </div>
  );
  const paste = (
    <div key="paste">
      <h3 className="font-bold">다른 앱에서 가져오기</h3>
      <p className="mt-0.5 mb-3 text-sm text-sub">예전 앱에서 복사한 옮기기 코드를 붙여 넣어요.</p>
      <PasteCode />
    </div>
  );
  return (
    <section id="transfer" className="mt-4 scroll-mt-20 rounded-2xl bg-card px-5 py-7 sm:px-8">
      <h2 className="text-lg font-bold">다른 앱·휴대폰으로 옮기기</h2>
      <p className="mt-0.5 text-sm text-sub">
        정보는 서버로 보내지 않아요. 옮기기 코드를 복사해 새 앱에 붙여 넣는 방식이에요.
      </p>
      <div className="mt-4">
        <WhatMoves />
      </div>
      {/* key가 있어 순서가 바뀌어도 칸이 새로 만들어지지 않는다(가져온 뒤 '옮겨 왔어요'가 남는다). */}
      <div className="mt-5 grid gap-7">{profile ? [copy, paste] : [paste, copy]}</div>
    </section>
  );
}

/** /move: 사이트 APK에서 Play 판으로 옮기는 순서. */
export function MoveSteps() {
  const siteApk = useIsSiteApk();
  const isApp = useIsApp();
  const [copied, setCopied] = useState(false);

  if (!siteApk) {
    return (
      <div className="mt-5 rounded-2xl bg-card p-5 sm:p-7">
        <p className="leading-relaxed">
          {isApp
            ? "이 앱은 이미 Google Play 버전이거나 옮기기를 지원하지 않는 버전이에요. 예전 앱에서 복사한 옮기기 코드가 있으면 내 정보 화면에서 붙여 넣어 주세요."
            : "이 안내는 사이트에서 받은 당첨각 앱 안에서 열어 주세요."}
        </p>
        {isApp && (
          <Link href="/profile#transfer" className="btn btn-primary mt-4 h-12 w-full">
            내 정보에서 붙여넣기
          </Link>
        )}
      </div>
    );
  }

  return (
    <ol className="mt-5 grid gap-3">
      <li className="rounded-2xl bg-card p-5 sm:p-7">
        <p className="text-sm font-bold text-stamp">1단계</p>
        <h2 className="mt-1 text-lg font-bold">옮기기 코드 복사</h2>
        <p className="mt-1 mb-4 text-[15px] leading-relaxed text-sub">
          이 앱을 지우면 휴대폰에만 있던 정보가 사라져요. 먼저 코드로 복사해 두세요.
        </p>
        <div className="mb-4">
          <WhatMoves />
        </div>
        <CopyCode onCopied={() => setCopied(true)} />
      </li>
      <li className={`rounded-2xl bg-card p-5 sm:p-7 ${copied ? "" : "opacity-60"}`}>
        <p className="text-sm font-bold text-stamp">2단계</p>
        <h2 className="mt-1 text-lg font-bold">이 앱 지우고 Play에서 받기</h2>
        <p className="mt-1 mb-4 text-[15px] leading-relaxed text-sub">
          버튼을 누르면 Play 스토어의 당첨각 화면이 열려요. ‘제거’를 눌러 이 앱을 지운 뒤, 같은 화면에서 ‘설치’를 눌러
          주세요.
        </p>
        <button type="button" className="btn btn-primary h-12 w-full" disabled={!copied} onClick={moveToPlay}>
          이 앱 지우고 Play에서 받기
        </button>
        {!copied && <p className="mt-2 text-sm text-sub">1단계에서 코드를 복사하면 누를 수 있어요.</p>}
      </li>
      <li className="rounded-2xl bg-card p-5 sm:p-7">
        <p className="text-sm font-bold text-stamp">3단계</p>
        <h2 className="mt-1 text-lg font-bold">새 앱에 붙여넣기</h2>
        <p className="mt-1 text-[15px] leading-relaxed text-sub">
          Play에서 받은 앱을 열고 아래 ‘내 정보’ 화면 맨 아래 ‘다른 앱에서 가져오기’에 코드를 붙여 넣으면 끝이에요. 카카오
          로그인을 했었다면 새 앱에서도 다시 로그인해 주세요. 다른 카카오 계정으로 로그인해도 옮긴 정보는 그대로예요.
        </p>
      </li>
    </ol>
  );
}
