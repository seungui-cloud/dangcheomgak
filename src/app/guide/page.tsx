import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { GuideSlides } from "@/components/guide/guide-popup";

export const metadata: Metadata = {
  title: "사용 가이드",
  description: "당첨각 앱으로 공공기관·지자체 이벤트를 찾고, 자동 응모하고, 결과를 챙기는 방법",
};

const SECTIONS = [
  { id: "start", title: "처음 시작하기" },
  { id: "find", title: "이벤트 찾기" },
  { id: "auto", title: "자동 응모" },
  { id: "bulk", title: "한 번에 응모" },
  { id: "manual", title: "직접 응모" },
  { id: "family", title: "가족과 함께 응모" },
  { id: "result", title: "응모 기록과 당첨 발표" },
  { id: "account", title: "로그인과 여러 기기" },
  { id: "app", title: "알림, 업데이트, 광고" },
  { id: "trouble", title: "이럴 때는" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

function Part({ id, children }: { id: SectionId; children: ReactNode }) {
  const title = SECTIONS.find((section) => section.id === id)!.title;
  return (
    <section id={id} className="mt-5 scroll-mt-20 rounded-xl bg-card p-5 leading-relaxed">
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="mt-3 grid gap-3">{children}</div>
    </section>
  );
}

function Steps({ children }: { children: ReactNode }) {
  return <ol className="grid list-decimal gap-2 pl-5 marker:font-bold">{children}</ol>;
}

/** 버튼이나 메뉴 이름. 앱 화면의 글자와 똑같이 적는다. */
const B = ({ children }: { children: ReactNode }) => <strong className="font-semibold">&lsquo;{children}&rsquo;</strong>;

export default function GuidePage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">당첨각 사용 가이드</h1>
      <p className="mt-2 leading-relaxed text-sub">
        당첨각은 공공기관·지자체가 공개한 무료 이벤트를 모아 보여 주고, 내가 확인하고 동의한 응모만 대신 채워서 내 주는
        안드로이드 앱이에요.
      </p>

      <div className="mt-5 rounded-xl bg-card p-5">
        <GuideSlides />
      </div>

      <h2 className="mt-10 text-xl font-extrabold tracking-tight">자세히 알아보기</h2>
      <nav aria-label="가이드 차례" className="mt-4 rounded-xl bg-card p-5">
        <h2 className="font-bold">차례</h2>
        <ol className="mt-2 grid gap-1 sm:grid-cols-2">
          {SECTIONS.map((section, index) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="link">
                {index + 1}. {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <Part id="start">
        <p>
          앱을 설치하지 않았다면{" "}
          <Link href="/install" className="link">
            앱 받기
          </Link>
          에서 받아 설치해요.
        </p>
        <Steps>
          <li>
            아래 메뉴의 <B>내 정보</B>를 열어요.
          </li>
          <li>
            이름과 휴대폰 번호를 적고 <B>저장</B>을 눌러요. 거의 모든 이벤트가 이 두 가지를 물어봐요.
          </li>
          <li>실물 경품을 받으려면 주소도, 인스타그램 이벤트에 참여하려면 아이디도 적어 두세요.</li>
        </Steps>
        <p className="text-sub">
          내 정보는 이 휴대폰에만 저장되고 당첨각 서버로 보내지 않아요. 응모할 때 그 이벤트의 응모 폼에만 들어가요.
        </p>
      </Part>

      <Part id="find">
        <p>
          <B>이벤트</B> 메뉴에 지금 응모할 수 있는 이벤트가 마감이 급한 순서로 나와요. 카드마다 경품, 응모 마감일, 당첨
          발표일, 필요한 정보가 적혀 있어요.
        </p>
        <ul className="grid list-disc gap-2 pl-5">
          <li>검색창에 기관, 이벤트, 경품 이름을 적어 찾을 수 있어요.</li>
          <li>방식(퀴즈, 설문, 투표 등)과 경품 종류로 골라 볼 수 있어요.</li>
          <li>
            <B>자동 응모</B> 표시가 있는 이벤트는 당첨각이 응모 폼을 대신 채워 낼 수 있어요.
          </li>
          <li>
            <B>오늘 마감</B>, <B>마감 임박</B> 표시를 놓치지 마세요.
          </li>
        </ul>
      </Part>

      <Part id="auto">
        <Steps>
          <li>
            이벤트 카드의 <B>자동 응모하기</B>를 눌러요.
          </li>
          <li>
            확인 화면에서 보낼 내 정보와 설문 답, 동의 내용을 확인해요. 필수 동의는 직접 체크해야 응모할 수 있어요. 마케팅
            수신 같은 선택 동의는 체크하지 않아도 돼요.
          </li>
          <li>남은 횟수가 없으면 짧은 광고가 나와요. 광고 1번을 끝까지 보면 자동 응모를 5번 할 수 있어요.</li>
          <li>
            당첨각이 이벤트 페이지를 열어 칸을 채우고 제출해요. 접수 안내가 확인되면 <B>응모 완료</B>에 자동으로 기록돼요.
            채우는 도중에 <B>직접 입력할게요</B>를 누르면 자동 입력을 멈추고, 채운 칸은 그대로 둔 채 직접 이어서 입력할 수
            있어요(앱 0.8.2부터). 이때도 접수되면 자동 응모 횟수 1회가 차감돼요.
          </li>
        </Steps>
        <p className="text-sub">
          응모 폼이 예전과 조금이라도 달라졌으면 제출하지 않고 멈춰요. 그때는 아래의 직접 응모로 내면 돼요. 공고에 자동
          참여를 막는 문구가 있거나 본인인증이 필요한 이벤트는 처음부터 자동 응모를 만들지 않아요.
        </p>
      </Part>

      <Part id="bulk">
        <p>
          자동 응모할 수 있는 이벤트가 여러 개면 목록 위의 <B>미응모 N건 자동 응모하기</B>로 한꺼번에 낼 수 있어요. 확인
          화면에서 이벤트 목록과 동의 내용을 한 번에 보고, 하나씩 차례로 제출해요.
        </p>
        <p className="text-sub">
          더 적을 것이 없는 이벤트만 들어가요. 성별, 나이, 사는 곳처럼 나에 대해 묻는 필수 질문이 있거나 서술형 답을 적어야
          하는 이벤트는 빠지니, 하나씩 응모해 주세요. 만족도처럼 의견을 묻는 객관식 질문은 보기 중 하나를 골라 내요.
        </p>
      </Part>

      <Part id="manual">
        <p>자동 응모가 없는 이벤트는 직접 응모해요.</p>
        <Steps>
          <li>
            <B>응모하러 가기</B>(자동 응모가 있는 이벤트는 <B>직접 응모하기</B>)를 누르면 앱 안에서 이벤트 페이지가 열려요.
          </li>
          <li>
            응모 폼이 보이면 하단의 <B>내 정보 채우기</B>를 눌러 주세요. 아는 칸을 대신 작성하니, 빨간 테두리 칸만 확인하면
            돼요.
          </li>
          <li>
            퀴즈 정답은 화면 하단에 하나씩 안내해 드려요. 객관식은 안내된 답을 고르고 <B>다음</B>을, 주관식은 <B>복사</B>한 뒤
            입력 칸에 붙여 넣어 주세요.
          </li>
          <li>직접 제출해요.</li>
          <li>
            접수 안내가 확인되면 자동으로 응모 완료에 기록돼요. 기록되지 않았다면 카드의 <B>응모했어요</B>를 눌러 주세요.
          </li>
        </Steps>
        <p className="text-sub">
          팔로우, 이웃 추가, 인증샷처럼 당첨각이 대신할 수 없는 일은 카드의 <B>직접 할 일</B>에 적혀 있어요.
        </p>
      </Part>

      <Part id="family">
        <p>본인이 동의한 가족이라면 그 사람의 정보로도 응모할 수 있어요.</p>
        <Steps>
          <li>
            <B>내 정보</B>에서 <B>+ 함께 응모할 사람</B>을 누르고, 어떤 사이인지와 정보를 적어 저장해요.
          </li>
          <li>
            이벤트 목록 위의 <B>누구로 볼까요</B>에서 사람을 고르면, 그 사람 기준으로 응모 전과 응모 완료가 따로 보여요.
          </li>
          <li>응모할 때 확인 화면에서 누구의 정보로 낼지 한 번 더 골라요.</li>
        </Steps>
        <p className="text-sub">
          로그인이 필요한 이벤트 페이지는 사람마다 따로 로그인한 상태로 열려요. 휴대폰이 이를 지원하지 않으면 앱이 알려
          주니, 로그인된 계정이 그 사람 것인지 확인해 주세요. 한 사람이 한 번만 응모할 수 있는 이벤트가 많으니 같은 사람으로
          두 번 내지 않게 조심해 주세요.
        </p>
      </Part>

      <Part id="result">
        <ul className="grid list-disc gap-2 pl-5">
          <li>
            응모한 이벤트는 <B>응모 완료</B>에 모이고, 카드에 당첨 발표일이 보여요.
          </li>
          <li>
            <B>당첨 발표 달력</B>에서 발표가 있는 날을 누르면 그날 발표하는 이벤트만 볼 수 있어요.
          </li>
          <li>
            잘못 기록됐다면 카드의 <B>되돌리기</B>로 응모 전으로 돌려요.
          </li>
        </ul>
        <p className="text-sub">당첨 연락은 이벤트를 연 기관이 문자나 전화로 직접 해요. 발표일 즈음 문자를 확인해 주세요.</p>
      </Part>

      <Part id="account">
        <p>
          <B>로그인</B> 메뉴에서 카카오로 로그인하면 응모 기록이 서버에 저장돼, 휴대폰을 바꾸거나 여러 기기에서 써도 기록이
          이어져요. 로그인하지 않아도 앱은 그대로 쓸 수 있어요.
        </p>
        <p className="text-sub">
          서버에는 카카오 회원번호와 응모 기록만 저장해요. 이름, 전화번호 같은 내 정보는 로그인해도 휴대폰에만 남아요. 탈퇴하면
          서버의 기록은 모두 지워져요.
        </p>
      </Part>

      <Part id="app">
        <ul className="grid list-disc gap-2 pl-5">
          <li>새 이벤트가 올라오면 알림으로 알려 드려요. 알림을 허용해 두세요.</li>
          <li>
            새 버전이 나오면 앱이 업데이트를 안내해요. 처음 한 번은 이 앱의 &lsquo;출처를 알 수 없는 앱 설치&rsquo;를 허용해야
            해요. 업데이트해도 내 정보와 기록은 그대로 남아요.
          </li>
          <li>
            광고 1번을 끝까지 보면 자동 응모를 5번 할 수 있어요(출시 기념). 접수되지 않은 응모는 횟수에서 빼지 않아요. 받은 코드가 있으면 <B>계정</B>의 <B>코드 입력</B>에 넣어 광고 없이 쓸
            수 있어요.
          </li>
        </ul>
      </Part>

      <Part id="trouble">
        <dl className="grid gap-3">
          <div>
            <dt className="font-semibold">&lsquo;제출하지 않았어요&rsquo;라고 나와요</dt>
            <dd className="text-sub">
              응모 폼이 바뀌었거나 마감됐을 수 있어요. 당첨각은 확실하지 않으면 제출하지 않아요. 직접 응모로 내 주세요.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">&lsquo;이벤트 페이지가 제출을 거절했어요&rsquo;라고 나와요</dt>
            <dd className="text-sub">
              이벤트 페이지가 응모를 받지 않았어요. 직접 응모하기로 페이지를 열어 다시 제출하거나, 접수됐는지 직접 확인해 주세요.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">&lsquo;업데이트가 필요해요&rsquo;라고 나와요</dt>
            <dd className="text-sub">
              응모 방식이 바뀌어 예전 버전으로는 응모할 수 없어요. <B>업데이트하기</B>를 눌러 주세요. 이벤트를 둘러보는 것은
              업데이트 전에도 할 수 있어요.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">자동 응모를 한 번 연습해 보고 싶어요</dt>
            <dd className="text-sub">
              <Link href="/practice" className="link">
                자동 입력 연습
              </Link>
              에서 실제 이벤트가 아닌 연습 폼으로 내 정보 채우기를 해 볼 수 있어요. 입력한 내용은 어디로도 보내지 않아요.
            </dd>
          </div>
        </dl>
      </Part>
    </>
  );
}
