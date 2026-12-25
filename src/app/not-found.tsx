import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "페이지를 찾을 수 없어요" };

/** 영문 기본 404 대신 보여 주는 한국어 안내. 머리글·푸터가 있는 공통 레이아웃 안에서 열린다. */
export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-5xl font-extrabold tracking-tight text-sub">404</p>
      <h1 className="mt-4 text-xl font-bold">페이지를 찾을 수 없어요</h1>
      <p className="mt-2 leading-relaxed text-sub">주소가 바뀌었거나 사라진 페이지예요. 아래에서 다시 시작해 주세요.</p>
      <Link href="/" className="btn btn-primary mt-6 inline-flex h-11 min-h-0 items-center px-5">
        처음으로
      </Link>
    </div>
  );
}
