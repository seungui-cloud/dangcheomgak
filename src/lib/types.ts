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
  note: string;
  /** 주최 측 원문을 마지막으로 확인한 날 */
  verifiedAt: string;
};

/** 이벤트별 응모 상태와 마지막으로 바꾼 시각(ms) */
export type Records = Record<string, { status: Status; at: number }>;

export type EventItem = CatalogEvent & { status: Status };
