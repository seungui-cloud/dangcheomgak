import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "개인정보처리방침" };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="mt-2 grid gap-2">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  const contact = process.env.CONTACT_EMAIL;
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">개인정보처리방침</h1>
      <p className="mt-1 text-sub">2026년 12월 23일부터 적용돼요.</p>
      <div className="mt-6 grid gap-8 rounded-2xl bg-card p-5 leading-relaxed sm:p-8">
        <Section title="서버에 저장하는 정보">
          <p>카카오 로그인을 한 경우에만 아래 정보를 저장해요. 로그인하지 않으면 서버에 저장하는 정보가 없어요.</p>
          <ul className="list-disc pl-5">
            <li>카카오 회원번호: 사용자를 구분하기 위해</li>
            <li>이벤트별 참여 상태와 바꾼 시각: 여러 기기에서 기록을 이어 보기 위해</li>
            <li>
              함께 응모할 사람을 구분하는 무작위 번호: 누구로 응모했는지 기록하기 위해. 그 사람의 이름, 관계, 연락처는
              저장하지 않아요.
            </li>
            <li>로그인 유지 정보: 로그인 상태를 유지하기 위해 (최대 90일)</li>
          </ul>
          <p>카카오에서 닉네임, 프로필 사진, 이메일, 전화번호를 받지 않아요.</p>
        </Section>
        <Section title="제보할 때 저장하는 정보">
          <p>이벤트 문제나 새 이벤트, 자동 응모 실패를 제보하면 아래 정보를 저장해요. 로그인하지 않아도 제보할 수 있어요.</p>
          <ul className="list-disc pl-5">
            <li>제보 내용: 고른 문제, 적은 글, 보낸 이벤트 주소, 자동 응모 실패 기록(실패한 단계와 안내 문구)</li>
            <li>앱 버전과 휴대폰 모델명: 문제를 재현하고 고치기 위해</li>
            <li>
              IP 주소를 날짜와 섞어 바꾼 값: 한 사람이 너무 많이 보내는 것을 막기 위해. 다음 날에는 같은 사람인지 알 수
              없어요.
            </li>
            <li>
              앱에서 새 이벤트를 제보하면 앱이 만든 무작위 제보 번호: 제보한 이벤트가 등록되면 광고 없이 쓰는 기간을 드리기
              위해. 이 번호로는 누구인지 알 수 없어요.
            </li>
          </ul>
          <p>이름, 연락처 같은 내 정보는 제보에 담지 않아요. 제보는 1년이 지나면 삭제해요.</p>
        </Section>
        <Section title="휴대폰에만 저장하는 정보">
          <p>
            내 정보에 입력한 이름, 휴대폰 번호, 이메일, 생년월일, 성별, 주소, 인스타그램 아이디는 당첨각 앱을 쓰는
            휴대폰에만 저장해요(컴퓨터용 확장 프로그램을 쓰면 그 확장 프로그램에도). 당첨각 서버로 보내지 않아서 운영자도
            볼 수 없어요.
          </p>
          <p>이벤트에 응모할 때 입력하고 제출한 정보는 각 이벤트 주최 측이 받아서 관리해요.</p>
        </Section>
        <Section title="보관과 삭제">
          <p>
            탈퇴하면 서버에 있는 회원번호와 참여 기록을 바로 삭제해요. 계정 페이지에서 언제든 탈퇴할 수 있어요. 휴대폰에
            저장한 내 정보는 앱의 내 정보 화면에서 삭제할 수 있어요.
          </p>
        </Section>
        <Section title="정보 처리를 맡기는 곳">
          <ul className="list-disc pl-5">
            <li>Vercel: 웹사이트 운영</li>
            <li>Neon: 데이터베이스 보관</li>
          </ul>
          <p>
            안드로이드 앱은 자동 응모를 시작하기 전에 Google AdMob 광고를 보여 줘요. 이때 Google이 광고를 보여 주고
            부정 클릭을 막기 위해 기기의 광고 ID, IP 주소로 추정한 대략적인 위치, 광고를 보고 누른 기록을 수집해요. 내 정보에
            저장한 이름과 연락처는 광고 쪽으로 보내지 않아요. 광고 ID는 휴대폰 설정의 개인정보 보호 &gt; 광고에서 지울 수
            있어요. 자세한 내용은{" "}
            <a href="https://policies.google.com/technologies/ads?hl=ko" className="link">
              Google 광고 정책
            </a>
            에서 볼 수 있어요.
          </p>
          <p>이 밖의 다른 곳에 정보를 팔거나 제공하지 않아요.</p>
          <p>주소 찾기는 카카오 우편번호 서비스를 사용하며, 입력한 검색어는 카카오로 전송돼요.</p>
        </Section>
        <Section title="이용자의 권리와 문의">
          <p>저장된 정보의 열람, 정정, 삭제, 처리 정지를 요청할 수 있어요. 만 14세 미만은 로그인할 수 없어요.</p>
          <p>
            {contact ? (
              <>
                개인정보 문의:{" "}
                <a href={`mailto:${contact}`} className="link">
                  {contact}
                </a>
              </>
            ) : (
              "문의처를 준비하고 있어요. 준비될 때까지 로그인 기능은 열지 않아요."
            )}
          </p>
        </Section>
      </div>
    </>
  );
}
