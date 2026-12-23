import type { ReactNode } from "react";

/**
 * 사용 가이드의 그림. 실제 앱 화면을 작게 흉내 내고, 누를 곳에 손가락 표시를 단다.
 * 화면 글자(버튼 이름 등)는 실제 앱과 똑같이 적는다. 앱 문구가 바뀌면 여기도 바꾼다.
 */

/** 휴대폰 화면 모양의 틀 */
function Screen({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`mx-auto flex h-48 w-full max-w-[17rem] flex-col gap-2 overflow-hidden rounded-2xl border-4 border-ink/85 bg-ground p-2.5 text-[11px] leading-snug ${className}`}
    >
      {children}
    </div>
  );
}

/** 누를 곳 표시: 깜빡이는 동그라미와 손가락 */
function Tap({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`relative inline-flex ${className}`}>
      {children}
      <span className="pointer-events-none absolute -inset-1 motion-safe:animate-pulse rounded-lg ring-3 ring-stamp/70" />
      <span className="pointer-events-none absolute -right-2 -bottom-3 text-lg drop-shadow">👆</span>
    </span>
  );
}

const Btn = ({ children, primary, className = "" }: { children: ReactNode; primary?: boolean; className?: string }) => (
  <span
    className={`inline-flex h-7 items-center justify-center rounded-md border px-2 font-semibold whitespace-nowrap ${
      primary ? "border-ink bg-ink text-white" : "border-line bg-card"
    } ${className}`}
  >
    {children}
  </span>
);

const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-lg bg-card p-2 shadow-sm ${className}`}>{children}</div>
);

const Badge = ({ children, className = "bg-mark" }: { children: ReactNode; className?: string }) => (
  <span className={`rounded px-1 py-px text-[10px] font-bold ${className}`}>{children}</span>
);

export function WelcomeArt() {
  return (
    <Screen>
      {[
        ["D-1", "☕ 커피 기프티콘, 100명", "bg-stamp text-white"],
        ["D-3", "🏪 편의점 상품권, 50명", "bg-ink text-white"],
        ["D-6", "🎁 모바일 상품권, 30명", "bg-ink text-white"],
      ].map(([day, prize, color]) => (
        <Card key={day}>
          <div className="flex items-center gap-1.5">
            <Badge className={color}>{day}</Badge>
            <span className="text-sub">응모 마감</span>
          </div>
          <p className="mt-1 font-bold">{prize}</p>
        </Card>
      ))}
    </Screen>
  );
}

export function ProfileArt() {
  return (
    <Screen>
      <p className="text-[13px] font-extrabold">내 정보</p>
      {[
        ["이름", "홍길동"],
        ["휴대폰 번호", "010-1234-5678"],
      ].map(([label, value]) => (
        <div key={label}>
          <p className="font-semibold">{label}</p>
          <p className="mt-0.5 rounded-md bg-card px-2 py-1">{value}</p>
        </div>
      ))}
      <div className="mt-auto flex justify-center pb-2">
        <Tap>
          <Btn primary className="w-40">
            저장
          </Btn>
        </Tap>
      </div>
    </Screen>
  );
}

export function AutoArt() {
  return (
    <Screen className="justify-center">
      <Card className="p-0">
        <div className="p-2">
          <div className="flex items-center gap-1.5">
            <Badge className="bg-stamp text-white">D-1</Badge>
            <span className="flex-1 text-sub">응모 마감 12월 24일</span>
            <Badge>자동 응모</Badge>
          </div>
          <p className="mt-1 font-bold">☕ 커피 기프티콘, 100명</p>
          <p className="text-sub">시민 퀴즈 이벤트</p>
        </div>
        <div className="grid grid-cols-2 gap-1.5 border-t-2 border-dashed border-line p-2 pb-3">
          <Tap>
            <Btn primary className="w-full">
              자동 응모하기
            </Btn>
          </Tap>
          <Btn>직접 응모하기</Btn>
        </div>
      </Card>
    </Screen>
  );
}

export function ConfirmArt() {
  return (
    <Screen>
      <p className="text-[13px] font-extrabold">자동 응모 확인</p>
      <Card>
        <p className="font-semibold">보낼 내 정보</p>
        <p className="text-sub">이름 홍길동 · 휴대폰 010-1234-5678</p>
      </Card>
      <Card>
        <p className="font-semibold">동의</p>
        <p className="flex items-center gap-1">
          <span className="inline-flex size-3.5 items-center justify-center rounded-sm bg-ink text-[9px] text-white">✓</span>
          개인정보 수집·이용 동의 (필수)
        </p>
      </Card>
      <div className="mt-auto flex justify-center pb-2">
        <Tap>
          <Btn primary className="w-44">
            동의하고 응모하기
          </Btn>
        </Tap>
      </div>
    </Screen>
  );
}

export function BulkArt() {
  return (
    <Screen>
      <div className="flex justify-center pt-1 pb-2">
        <Tap>
          <Btn primary className="w-full">
            미응모 7건 자동 응모하기
          </Btn>
        </Tap>
      </div>
      {["☕ 커피 기프티콘 · 시민 퀴즈", "🏪 편의점 상품권 · 만족도 조사", "🎁 모바일 상품권 · 소식지 설문"].map((title) => (
        <Card key={title} className="flex items-center gap-1.5 py-1.5">
          <Badge>자동 응모</Badge>
          <span className="truncate">{title}</span>
        </Card>
      ))}
    </Screen>
  );
}

export function ManualArt() {
  return (
    <Screen className="gap-1.5">
      <Card className="grid gap-1">
        <p className="font-bold">이벤트 응모 폼</p>
        <p className="rounded bg-ground px-1.5 py-0.5 ring-2 ring-stamp/60">이름: 홍길동</p>
        <p className="rounded bg-ground px-1.5 py-0.5 ring-2 ring-stamp/60">연락처: 010-1234-5678</p>
        <p className="rounded bg-ground px-1.5 py-0.5 text-sub">퀴즈 정답: (붙여 넣기)</p>
      </Card>
      <div className="flex justify-center">
        <Tap>
          <Btn primary className="w-36">
            내 정보 채우기
          </Btn>
        </Tap>
      </div>
      <div className="mt-auto rounded-lg bg-mark p-1.5">
        <p className="font-bold">응모를 마쳤나요?</p>
        <p>접수 안내가 확인되면 자동으로 기록돼요.</p>
      </div>
    </Screen>
  );
}

export function FamilyArt() {
  return (
    <Screen>
      <p className="font-semibold">누구로 볼까요</p>
      <div className="flex gap-1.5">
        <Btn primary>나</Btn>
        <Tap>
          <Btn>엄마</Btn>
        </Tap>
        <Btn>남편</Btn>
      </div>
      <Card className="mt-2">
        <p className="font-bold">함께 응모할 사람</p>
        <p className="text-sub">엄마 · 김영희 · 010-9876-5432</p>
        <p className="mt-1 text-[10px] text-sub">본인이 동의한 사람의 정보만 저장할 수 있어요.</p>
      </Card>
      <div className="mt-auto">
        <Btn className="w-full">+ 함께 응모할 사람</Btn>
      </div>
    </Screen>
  );
}

export function ResultArt() {
  const days = Array.from({ length: 14 }, (_, i) => i + 21);
  return (
    <Screen>
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-line/60 p-1 text-center font-semibold">
        <span className="py-1 text-sub">응모 전 3</span>
        <span className="rounded-md bg-card py-1">응모 완료 5</span>
      </div>
      <Card>
        <p className="font-bold">당첨 발표 달력</p>
        <div className="mt-1 grid grid-cols-7 gap-0.5 text-center">
          {days.map((day) => {
            const date = day > 31 ? day - 31 : day;
            const marked = date === 31 || date === 2;
            return (
              <span key={day} className={`rounded py-0.5 ${marked ? "bg-mark font-bold" : ""}`}>
                {date}
              </span>
            );
          })}
        </div>
      </Card>
      <p className="mt-auto rounded-lg bg-card p-1.5">🔔 새 이벤트 3건이 올라왔어요</p>
    </Screen>
  );
}
