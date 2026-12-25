import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "계정·데이터 삭제 안내" };

const CONTACT = "nahee.help@gmail.com";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="mt-2 grid gap-2">{children}</div>
    </section>
  );
}

/**
 * 로그인 없이 누구나 볼 수 있는 계정·데이터 삭제 안내(Play의 계정 삭제 요건).
 * 프록시가 가리지 않는 경로라 웹에서도 그대로 열린다(src/proxy.ts).
 */
export default function AccountDeletePage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">계정·데이터 삭제 안내</h1>
      <p className="mt-1 text-sub">당첨각 앱(com.dangcheomgak.app)</p>
      <div className="mt-6 grid gap-8 rounded-2xl bg-card p-5 leading-relaxed sm:p-8">
        <Section title="앱에서 바로 삭제하기">
          <p>당첨각 앱을 쓰고 있다면 로그인한 뒤 아래 순서로 언제든 탈퇴할 수 있어요.</p>
          <ol className="list-decimal pl-5">
            <li>앱 아래쪽 메뉴에서 &lsquo;계정&rsquo;을 눌러요.</li>
            <li>&lsquo;회원 탈퇴&rsquo;를 누르고 카카오로 본인 확인을 한 번 더 해요.</li>
            <li>확인되면 서버에 있던 정보가 바로 삭제되고 카카오 연결도 해제돼요.</li>
          </ol>
        </Section>
        <Section title="삭제되는 정보">
          <p>카카오 로그인을 한 경우 서버에 저장되는 아래 정보가 모두 삭제돼요.</p>
          <ul className="list-disc pl-5">
            <li>카카오 회원번호</li>
            <li>이벤트별 참여 상태와 바꾼 시각</li>
            <li>함께 응모할 사람을 구분하는 무작위 번호</li>
            <li>로그인 유지 정보</li>
          </ul>
          <p>
            이름·휴대폰 번호·주소 같은 내 정보는 애초에 서버로 보내지 않고 휴대폰에만 저장돼요. 앱의 &lsquo;내 정보&rsquo; 화면에서
            지우거나 앱을 삭제하면 함께 사라져요.
          </p>
        </Section>
        <Section title="로그인 없이 삭제를 요청하려면">
          <p>
            앱을 더 이상 쓸 수 없는 경우, 아래 이메일로 삭제를 요청하면 본인 확인 후 서버에 남은 정보를 삭제해 드려요.
          </p>
          <p>
            문의:{" "}
            <a href={`mailto:${CONTACT}`} className="link font-semibold text-ink">
              {CONTACT}
            </a>
          </p>
        </Section>
        <Section title="보관 기간">
          <p>탈퇴하면 서버의 회원번호와 참여 기록은 즉시 삭제돼요. 계정과 연결되지 않은 제보 내역은 1년이 지나면 자동으로 삭제돼요.</p>
          <p>
            자세한 내용은{" "}
            <Link href="/privacy" className="link font-semibold text-ink">
              개인정보처리방침
            </Link>
            에서 확인할 수 있어요.
          </p>
        </Section>
      </div>
    </>
  );
}
