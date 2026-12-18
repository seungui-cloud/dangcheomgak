import type { Metadata } from "next";
import Link from "next/link";
import { ExtensionStatus } from "@/components/extension-status";

export const metadata: Metadata = { title: "자동 입력 설치" };

export default function InstallPage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">자동 입력 설치</h1>
      <p className="mt-1 text-sub">컴퓨터용 Chrome 확장 프로그램과 안드로이드 앱이 있어요.</p>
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
        <p className="mt-4 text-sm text-sub">
          이미 설치했는데 자동 응모하기를 눌러 이 페이지가 열렸다면, 파일을 새로 받아 다시 설치해 주세요.
        </p>
      </section>
      <section id="android" className="mt-4 scroll-mt-20 rounded-xl bg-card p-5 sm:p-7">
        <h2 className="text-lg font-bold">안드로이드 앱</h2>
        <ol className="mt-3 grid list-decimal gap-3 pl-5">
          <li>
            휴대폰의 Chrome에서{" "}
            <a href="/app/dangcheomgak.apk" download className="link font-semibold">
              안드로이드 앱 받기
            </a>
            를 눌러요.
          </li>
          <li>받은 파일을 열고, 출처를 알 수 없는 앱 설치를 묻으면 Chrome에 한 번 허용해요.</li>
          <li>설치를 누르면 끝이에요. 이미 앱이 있으면 그 위에 업데이트되고, 내 정보와 기록은 그대로 남아요.</li>
        </ol>
        <p className="mt-4 text-sm text-sub">설치한 뒤에는 앱이 새 버전을 스스로 확인해서 업데이트를 안내해요.</p>
      </section>
      <section className="mt-4 rounded-xl bg-card p-5 sm:p-7">
        <h2 className="text-lg font-bold">사용 방법</h2>
        <ol className="mt-3 grid list-decimal gap-3 pl-5">
          <li>자동 응모하기가 있는 이벤트는 내용을 확인하고 동의하면 입력과 제출까지 대신해요.</li>
          <li>다른 이벤트는 응모 폼이 보이는 페이지에서 Chrome 오른쪽 위의 당첨각 아이콘을 눌러요.</li>
          <li>채울 항목을 확인하고 채우기 버튼을 눌러요.</li>
          <li>채운 뒤에는 퀴즈, 설문, 개인정보 동의, 인증번호를 직접 확인하고 제출해요.</li>
          <li>새 이벤트가 올라오면 Chrome 알림으로 알려 드려요.</li>
        </ol>
        <Link href="/practice" className="btn mt-5">
          연습 페이지에서 해보기
        </Link>
      </section>
    </>
  );
}
