export const METHODS = {
  quiz: "퀴즈",
  survey: "설문",
  vote: "투표",
  comment: "사연 쓰기",
  signup: "가입 이벤트",
} as const;

export const NEEDS = {
  login: "로그인",
  signup: "회원가입",
  subscribe: "뉴스레터 구독",
  identity: "본인인증",
  sns: "SNS 미션",
} as const;

export const STATUSES = {
  todo: "응모 전",
  applied: "응모함",
  won: "당첨",
  lost: "미당첨",
} as const;

export type Method = keyof typeof METHODS;
export type Need = keyof typeof NEEDS;
export type Status = keyof typeof STATUSES;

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
  needs: Need[];
  /** 대상, 주의할 점 */
  note: string;
  /** 주최 측 원문을 마지막으로 확인한 날 */
  verifiedAt: string;
};

export type EventItem = CatalogEvent & { status: Status };


export type Profile = {
  name: string;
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
