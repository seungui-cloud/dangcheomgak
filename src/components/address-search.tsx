"use client";

import { useEffect, useRef, useState } from "react";

type PostcodeResult = { zonecode: string; roadAddress: string; jibunAddress: string };
type PostcodeConstructor = new (options: {
  oncomplete: (result: PostcodeResult) => void;
  width: string;
  height: string;
}) => { embed: (element: HTMLElement) => void };

declare global {
  interface Window {
    daum?: { Postcode?: PostcodeConstructor };
  }
}

const SCRIPT = "https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";

function loadPostcode(): Promise<PostcodeConstructor> {
  return new Promise((resolve, reject) => {
    const done = () => (window.daum?.Postcode ? resolve(window.daum.Postcode) : reject(new Error("no Postcode")));
    if (window.daum?.Postcode) return done();
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.onload = done;
    script.onerror = () => {
      script.remove();
      reject(new Error("load failed"));
    };
    document.head.append(script);
  });
}

/** 카카오 우편번호 서비스. 버튼을 눌렀을 때만 불러온다. */
export function AddressSearch({ onSelect }: { onSelect: (zip: string, address: string) => void }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const select = useRef(onSelect);

  useEffect(() => {
    select.current = onSelect;
  });

  useEffect(() => {
    if (!open) return;
    let active = true;
    loadPostcode()
      .then((Postcode) => {
        if (!active || !container.current) return;
        new Postcode({
          width: "100%",
          height: "100%",
          oncomplete: (result) => {
            select.current(result.zonecode, result.roadAddress || result.jibunAddress);
            setOpen(false);
          },
        }).embed(container.current);
      })
      .catch(() => {
        if (!active) return;
        setFailed(true);
        setOpen(false);
      });
    return () => {
      active = false;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="btn h-[52px] self-end"
        aria-expanded={open}
        onClick={() => {
          setFailed(false);
          setOpen(!open);
        }}
      >
        {open ? "닫기" : "주소 찾기"}
      </button>
      {failed && (
        <p role="alert" className="col-span-full text-sm text-stamp">
          주소 찾기를 불러오지 못했어요. 아래 칸에 직접 입력해 주세요.
        </p>
      )}
      {open && (
        <div className="col-span-full">
          <div ref={container} className="h-[420px] overflow-hidden rounded-[10px] border border-line" />
          <p className="mt-1.5 text-sm text-sub">카카오 우편번호 서비스로 검색해요. 검색어는 카카오로 전송돼요.</p>
        </div>
      )}
    </>
  );
}
