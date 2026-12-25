import type { Metadata } from "next";
import Link from "next/link";
import { APK_URL } from "@/lib/app";

export const metadata: Metadata = { title: "당첨각 앱" };

const FEATURES = [
  {
    title: "마감일, 발표일, 경품을 한눈에",
    text: "공공기관·지자체가 공개한 무료 이벤트(퀴즈, 설문, 투표)를 모아 마감이 급한 순서로 보여 줘요.",
  },
  {
    title: "확인하고 동의하면 대신 응모",
    text: "보낼 내 정보와 동의 내용을 먼저 보여 드리고, 동의한 뒤에만 응모 폼을 채우고 제출해요. 자동 응모할 수 있는 이벤트는 한 번에 응모할 수도 있어요.",
  },
  {
    title: "내 정보는 휴대폰에만",
    text: "이름과 연락처는 서버로 보내지 않고 휴대폰에만 저장해요. 동의한 가족의 정보로 함께 응모할 수도 있어요.",
  },
  {
    title: "새 이벤트와 당첨 발표 알림",
    text: "새 이벤트가 올라오면 알려 드리고, 응모한 이벤트의 당첨 발표일을 모아 보여 줘요.",
  },
];

/**
 * 앱 밖의 브라우저로 들어오면 어느 주소든 이 페이지를 보여 준다(src/proxy.ts).
 * 응모, 자동 입력, 내 정보는 앱 안에서만 된다.
 */
export default function InstallPage() {
  return (
    <>
      <section className="rounded-2xl bg-card p-6 sm:p-9">
        <p className="text-sm font-bold text-stamp">안드로이드 앱</p>
        <h1 className="mt-2 text-[26px] leading-tight font-extrabold tracking-tight sm:text-3xl">
          무료 이벤트, 모아 보고 대신 응모해요
        </h1>
        <p className="mt-3 max-w-prose text-sub">
          당첨각은 공공기관·지자체 이벤트를 모아 보여 주고, 확인한 뒤에만 응모 폼을 대신 채워 주는 앱이에요. 응모와
          내 정보 저장은 앱에서 할 수 있어요.
        </p>
        <a href={APK_URL} download className="btn btn-primary mt-6 h-[52px] w-full text-base sm:w-auto sm:px-8">
          안드로이드 앱 받기
        </a>
        <p className="mt-2 text-sm text-sub">Google Play 출시를 준비하고 있어요. 지금은 여기서 받아 설치해요.</p>
      </section>

      <section className="mt-4 grid gap-3 sm:grid-cols-2">
        {FEATURES.map(({ title, text }) => (
          <div key={title} className="rounded-xl bg-card p-5">
            <h2 className="font-bold">{title}</h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-sub">{text}</p>
          </div>
        ))}
      </section>

      <section id="android" className="mt-4 scroll-mt-20 rounded-xl bg-card p-5 sm:p-7">
        <h2 className="text-lg font-bold">설치 방법</h2>
        <ol className="mt-3 grid list-decimal gap-3 pl-5">
          <li>
            휴대폰의 Chrome에서{" "}
            <a href={APK_URL} download className="link font-semibold">
              안드로이드 앱 받기
            </a>
            를 눌러요.
          </li>
          <li>받은 파일을 열고, 출처를 알 수 없는 앱 설치를 물으면 Chrome에 한 번 허용해요.</li>
          <li>설치를 누르면 끝이에요. 이미 앱이 있으면 그 위에 업데이트되고, 내 정보와 기록은 그대로 남아요.</li>
        </ol>
        <p className="mt-4 text-sm text-sub">설치한 뒤에는 앱이 새 버전을 스스로 확인해서 업데이트를 안내해요.</p>
      </section>

      <section className="mt-4 rounded-xl bg-card p-5 sm:p-7">
        <h2 className="text-lg font-bold">이런 이벤트만 대신 응모해요</h2>
        <ul className="mt-3 grid list-disc gap-2 pl-5 text-[15px] leading-relaxed">
          <li>공고에 자동 참여를 막는 문구가 없고, 본인인증이 없는 폼만 대신 응모해요.</li>
          <li>폼이 조금이라도 바뀌었으면 제출하지 않고 멈춰요.</li>
          <li>사연 쓰기, 팔로우, 인증샷처럼 직접 해야 하는 일은 알려 드리고 직접 하게 해요.</li>
        </ul>
      </section>

      <section className="mt-4 rounded-xl bg-card p-5 text-sm leading-relaxed text-sub sm:p-7">
        <h2 className="text-base font-bold text-ink">정보 출처 및 안내</h2>
        <p className="mt-2">
          당첨각은 정부·공공기관이 운영하거나 대표하는 앱이 아니며, 정부와 제휴 관계가 없는 민간 서비스입니다. 공공기관·지자체 등이
          공개한 무료 이벤트 정보를 모아 보여 드립니다.
        </p>
        <p className="mt-2">
          각 이벤트의 주최 기관·마감일·경품·당첨 발표일 등 원본 정보는 이벤트 상세 화면에 표시된 주최 기관 공식 페이지 링크에서
          확인할 수 있습니다. 참여 전 공식 페이지에서 최신 내용을 확인해 주세요.
        </p>
        <p className="mt-2">
          문의: <a href="mailto:nahee.help@gmail.com" className="link font-semibold text-ink">nahee.help@gmail.com</a>
        </p>
      </section>

      <p className="mt-4 text-center">
        <Link href="/guide" className="link font-semibold">
          사용 가이드 보기
        </Link>
      </p>
    </>
  );
}
