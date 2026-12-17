import type { Metadata } from "next";
import Link from "next/link";
import { ExtensionStatus } from "@/components/extension-status";

export const metadata: Metadata = { title: "자동 입력 설치" };

export default function InstallPage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">자동 입력 설치</h1>
      <p className="mt-1 text-sub">컴퓨터용 Chrome에서 쓸 수 있어요.</p>
      <ExtensionStatus />
      <section className="mt-4 rounded-xl bg-card p-5 sm:p-7">
        <h2 className="text-lg font-bold">설치 방법</h2>
        <ol className="mt-3 grid list-decimal gap-3 pl-5">
          <li>
            <a href="/dangcheomgak-extension.zip" download className="link font-semibold">
              확장 프로그램 파일 받기
            </a>
            를 누르고, 받은 파일의 압축을 풀어요.
          </li>
          <li>
            Chrome 주소창에 <code className="rounded bg-ground px-1.5 py-0.5">chrome://extensions</code>를 입력해요.
          </li>
          <li>오른쪽 위의 개발자 모드를 켜요.</li>
          <li>압축해제된 확장 프로그램을 로드합니다 버튼을 누르고, 압축을 푼 폴더를 선택해요.</li>
          <li>이 페이지를 새로고침하면 연결 상태가 바뀌어요.</li>
        </ol>
      </section>
      <section className="mt-4 rounded-xl bg-card p-5 sm:p-7">
        <h2 className="text-lg font-bold">사용 방법</h2>
        <ol className="mt-3 grid list-decimal gap-3 pl-5">
          <li>응모 폼이 보이는 페이지에서 Chrome 오른쪽 위의 당첨각 아이콘을 눌러요.</li>
          <li>채울 항목을 확인하고 채우기 버튼을 눌러요.</li>
          <li>퀴즈, 설문, 개인정보 동의, 인증번호를 직접 확인하고 제출해요.</li>
          <li>새 이벤트가 올라오면 Chrome 알림으로 알려 드려요.</li>
        </ol>
        <Link href="/practice" className="btn mt-5">
          연습 페이지에서 해보기
        </Link>
      </section>
    </>
  );
}
