"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/** 오른쪽에 띄울 페이지 하나 */
export type PreviewTarget = { label: string; url: string };

type Check = { url: string; framable: boolean; title: string } | { error: string };

const OPEN_KEY = "dangcheomgak.admin-preview";

const WIDE = "(min-width: 1024px)";

/** 오른쪽 칸을 둘 만큼 넓은 화면인지. 좁아지면 칸을 그리지 않아 페이지 확인도 하지 않는다. */
export function useWide() {
  return useSyncExternalStore(
    (change) => {
      const query = matchMedia(WIDE);
      query.addEventListener("change", change);
      return () => query.removeEventListener("change", change);
    },
    () => matchMedia(WIDE).matches,
    () => false,
  );
}

/** 넓은 화면에서 오른쪽 칸을 켤지. 끈 것을 기억해 둔다. */
export function usePreviewOpen() {
  // 관리 화면은 로그인 확인 뒤 브라우저에서만 그려지므로 처음부터 저장된 값을 읽는다.
  const [open, setOpen] = useState(() => typeof window !== "undefined" && localStorage.getItem(OPEN_KEY) !== "off");
  const change = (next: boolean) => {
    setOpen(next);
    localStorage.setItem(OPEN_KEY, next ? "on" : "off");
  };
  return [open, change] as const;
}

/** 구글 폼은 embedded=true를 붙여야 다른 화면 안에서 열린다. */
function embeddable(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "docs.google.com" && parsed.pathname.includes("/forms/")) parsed.searchParams.set("embedded", "true");
    return parsed.href;
  } catch {
    return url;
  }
}

/** 다른 화면 안에서는 빈 화면만 나오는 사이트(머리말로 막지 않고 스크립트로 그린다). 사본도 스크립트가 없어 비어 보인다. */
const NO_FRAME = /^https?:\/\/(form\.naver\.com|naver\.me)\//;

/** 화면 오른쪽 절반에 따로 창을 띄운다. 관리 화면 창을 왼쪽 절반으로 줄여 나란히 쓴다. */
function openBeside(url: string) {
  const area = screen as Screen & { availLeft?: number; availTop?: number };
  const width = Math.round(area.availWidth / 2);
  const features = `popup=yes,left=${(area.availLeft ?? 0) + width},top=${area.availTop ?? 0},width=${width},height=${area.availHeight}`;
  window.open(url, "dangcheomgak-event-page", features);
}

const isWebUrl = (url: string) => /^https?:\/\/[^/\s]+\.[^/\s]+/.test(url.trim());

/**
 * 새 이벤트를 넣을 때 오른쪽에 이벤트 페이지를 띄워 보며 입력하게 한다(넓은 화면에서만).
 * 다른 화면 안에 띄워지는 것을 막는 사이트는 서버가 받아 온 읽기용 사본으로 보여 준다(입력·제출은 안 됨).
 */
export function PagePreview({ targets, onClose }: { targets: PreviewTarget[]; onClose: () => void }) {
  const usable = targets.filter((target) => isWebUrl(target.url));
  const [picked, setPicked] = useState(0);
  const target = usable[Math.min(picked, usable.length - 1)];
  const url = target?.url.trim() ?? "";
  const [check, setCheck] = useState<{ for: string; result: Check } | null>(null);
  const [mode, setMode] = useState<"auto" | "original" | "copy">("auto");
  const [reload, setReload] = useState(0);

  // 주소를 치는 동안 매번 묻지 않도록 잠시 기다렸다가 확인한다.
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const result: Check = await fetch(`/api/admin/page-copy?mode=check&url=${encodeURIComponent(url)}`, { signal: controller.signal })
        .then((response) => response.json())
        .catch((error) => ({ error: (error as Error).name === "AbortError" ? "" : "페이지를 확인하지 못했어요." }));
      if (!controller.signal.aborted) setCheck({ for: url, result });
    }, 600);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [url, reload]);

  const result = check?.for === url ? check.result : null;
  const blocked = result && "framable" in result && !result.framable;
  const scriptOnly = NO_FRAME.test(url);
  const showCopy = mode === "copy" || (mode === "auto" && blocked);
  const frameUrl = !url || !result || scriptOnly
    ? ""
    : showCopy
      ? `/api/admin/page-copy?url=${encodeURIComponent(url)}&r=${reload}`
      : embeddable(url);

  return (
    <aside className="admin-preview fixed inset-y-0 right-0 z-30 hidden w-1/2 flex-col border-l border-line bg-card lg:flex" aria-label="이벤트 페이지">
      <div className="flex flex-wrap items-center gap-2 border-b border-line p-2 text-sm">
        {usable.length > 1 &&
          usable.map((item, index) => (
            <button
              key={item.label}
              type="button"
              className={`btn !px-3 !py-1 ${item === target ? "btn-primary" : ""}`}
              onClick={() => setPicked(index)}
            >
              {item.label}
            </button>
          ))}
        {url && (
          <>
            <button
              type="button"
              className={`btn !px-3 !py-1 ${scriptOnly ? "hidden" : ""}`}
              onClick={() => setMode(showCopy ? "original" : "copy")}
              title="원본이 안 보이면 읽기용 사본으로 바꿔 보세요."
            >
              {showCopy ? "원본으로 보기" : "읽기용 사본으로 보기"}
            </button>
            <button type="button" className="btn !px-3 !py-1" onClick={() => setReload((count) => count + 1)}>
              새로 고침
            </button>
            <button type="button" className="btn !px-3 !py-1" onClick={() => openBeside(url)} title="화면 오른쪽 절반에 따로 창을 띄워요.">
              오른쪽에 새 창으로
            </button>
          </>
        )}
        <button type="button" className="btn ml-auto !px-3 !py-1" onClick={onClose}>
          닫기
        </button>
      </div>
      {url && result && !scriptOnly && (
        <p className="border-b border-line px-3 py-1.5 text-xs text-sub">
          {"error" in result && result.error
            ? `페이지를 확인하지 못했어요: ${result.error} 원본으로 보이지 않으면 '오른쪽에 새 창으로'를 눌러 주세요.`
            : showCopy
              ? `${blocked ? "이 사이트는 다른 화면 안에 띄우는 걸 막아 두어 " : ""}읽기용 사본으로 보여 줘요. 글과 그림은 보이지만 누르거나 입력할 수는 없어요.`
              : "원본 페이지예요. 여기서 응모를 제출하지 않도록 조심해 주세요."}
        </p>
      )}
      {frameUrl ? (
        <iframe
          key={frameUrl}
          title={`${target.label} 미리 보기`}
          src={frameUrl}
          className="min-h-0 w-full flex-1 bg-white"
          // 원본은 그 사이트 그대로(폼 입력 가능), 사본은 아무것도 실행되지 않게 연다.
          sandbox={showCopy ? "" : "allow-scripts allow-same-origin allow-forms allow-popups"}
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="grid flex-1 place-items-center p-6 text-center text-sm text-sub">
          {scriptOnly ? (
            <div>
              <p>네이버 폼은 다른 화면 안에서 보이지 않아요.</p>
              <button type="button" className="btn btn-primary mt-3" onClick={() => openBeside(url)}>
                오른쪽에 새 창으로 열기
              </button>
            </div>
          ) : url ? (
            "페이지를 확인하고 있어요…"
          ) : (
            "왼쪽에 공고 주소를 넣으면 여기에 이벤트 페이지를 띄워요."
          )}
        </div>
      )}
    </aside>
  );
}
