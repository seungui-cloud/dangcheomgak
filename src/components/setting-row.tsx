import type { ReactNode } from "react";

/** 계정 화면의 설정 목록 한 줄: 왼쪽 아이콘, 제목과 설명, 오른쪽 버튼. 아래에 펼칠 내용(children)을 둘 수 있다. */
export function SettingRow({
  icon,
  title,
  text,
  action,
  children,
}: {
  icon: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="px-5 py-4 sm:px-6">
      <div className="flex min-h-11 items-center gap-3.5">
        <SettingIcon>{icon}</SettingIcon>
        <div className="min-w-0 flex-1">
          <p className="font-bold">{title}</p>
          {text && <p className="mt-0.5 text-sm text-sub">{text}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export function SettingIcon({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "mark" | "ok" }) {
  const color = { plain: "bg-ground text-ink", mark: "bg-mark text-ink", ok: "bg-ok text-white" }[tone];
  return (
    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${color}`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </span>
  );
}

/** 오른쪽 끝의 › */
export const Chevron = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 text-sub" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export const ICON_PHONE = (
  <>
    <rect x="6.5" y="3" width="11" height="18" rx="2.5" />
    <path d="M11 17.5h2" />
  </>
);
export const ICON_KEY = (
  <>
    <circle cx="8.5" cy="15.5" r="4.5" />
    <path d="m11.7 12.3 8.3-8.3m-4 4 2.5 2.5M13.8 10.2l2 2" />
  </>
);
export const ICON_BOOK = <path d="M12 6.5C10.5 5.2 8.2 4.5 4 4.5v13c4.2 0 6.5.7 8 2 1.5-1.3 3.8-2 8-2v-13c-4.2 0-6.5.7-8 2Zm0 0v13" />;
export const ICON_SYNC = (
  <>
    <path d="M19.5 12a7.5 7.5 0 0 1-13.1 5M4.5 12a7.5 7.5 0 0 1 13.1-5" />
    <path d="M17.8 3.5v3.7h-3.7M6.2 20.5v-3.7h3.7" />
  </>
);
export const ICON_CHECK = <path d="m5 12.5 4.5 4.5L19 7.5" />;
