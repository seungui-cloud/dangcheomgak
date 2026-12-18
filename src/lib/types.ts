export const METHODS = {
  quiz: "퀴즈",
  survey: "설문",
  vote: "투표",
  comment: "사연 쓰기",
  signup: "가입 이벤트",
} as const;

export const STATUSES = {
  todo: "응모 전",
  applied: "응모함",
  won: "당첨",
  lost: "미당첨",
} as const;

export type Method = keyof typeof METHODS;
export type Status = keyof typeof STATUSES;

export type Profile = {
  name: string;
  /** 숫자만 */
  phone: string;
  email: string;
  /** YYYY-MM-DD */
  birth: string;
  gender: "" | "male" | "female";
  zip: string;
  address: string;
  addressDetail: string;
  instagram: string;
};

export const PROFILE_LABELS: Record<keyof Profile, string> = {
  name: "이름",
  phone: "휴대폰 번호",
  email: "이메일",
  birth: "생년월일",
  gender: "성별",
  zip: "우편번호",
  address: "주소",
  addressDetail: "상세주소",
  instagram: "인스타그램 아이디",
};

/**
 * 자동 응모 설명서. 공고에 자동 참여 금지 문구가 없고, 본인인증이나 로그인이 없는 폼에만 만든다.
 * 확장 프로그램이 이 내용으로 사용자에게 확인받은 뒤 제출한다.
 */
export type AutoApply = {
  questions: { id: string; label: string; hint: string; multiline?: boolean; maxLength: number }[];
  /** 폼의 동의 문구를 그대로 옮긴다. 사용자가 모두 직접 체크해야 한다. */
  consents: { label: string; detail: string }[];
  recipe: {
    /** 응모 칸을 모두 담은 요소. <form>이 아니어도 된다. */
    form: string;
    /** 폼이 바뀌지 않았는지 확인할 문구 */
    expect: { selector: string; text: string }[];
    /** text:는 퀴즈 정답처럼 정해진 글자를 그대로 넣는다. 사용자가 볼 수 있게 consents에도 적는다. */
    fields: {
      selector: string;
      value: `profile.${string}` | `phone.${1 | 2 | 3}` | `answer.${string}` | `text:${string}`;
    }[];
    checks: { selector: string }[];
    submit: string;
    /** 제출할 때 페이지가 띄우는 확인 창 문구. 정확히 이 문구일 때만 '확인'을 누른다. */
    confirm?: string;
    /** 페이지 이동 없이 결과를 보여 주는 폼: 이 문구가 보이면 접수된 것으로 본다. 없으면 사용자에게 묻는다. */
    done?: { selector: string; text: string };
  };
};

export type CatalogEvent = {
  id: string;
  title: string;
  host: string;
  url: string;
  prize: string;
  /** YYYY-MM-DD, 모르면 빈 문자열 */
  deadline: string;
  announceDate: string;
  method: Method;
  /** 응모 폼이 요구하는 내 정보 */
  fields: (keyof Profile)[];
  /** 참여 대상 조건. 공고에 있을 때만 적는다. */
  target?: { minAge?: number; regions?: string[] };
  /** 자동 입력으로 끝나지 않아 본인이 직접 해야 하는 일 */
  tasks: string[];
  auto?: AutoApply;
  note: string;
  /** 주최 측 원문을 마지막으로 확인한 날 */
  verifiedAt: string;
};

/** 이벤트별 응모 상태와 마지막으로 바꾼 시각(ms) */
export type Records = Record<string, { status: Status; at: number }>;

export type EventItem = CatalogEvent & { status: Status };
