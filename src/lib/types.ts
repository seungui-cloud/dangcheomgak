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
  /** 숫자만. 응모에 기본으로 쓰는 번호 */
  phone: string;
  /** 다른 휴대폰 번호들. 숫자만, 쉼표로 구분. 자동 응모 때 어느 번호로 낼지 고른다. */
  otherPhones: string;
  email: string;
  /** YYYY-MM-DD */
  birth: string;
  gender: "" | "male" | "female";
  zip: string;
  address: string;
  addressDetail: string;
  instagram: string;
  /** 유튜브 채널명(@핸들 등). 구독 이벤트에서 구독한 계정을 확인할 때 쓴다. */
  youtube: string;
};

/**
 * 함께 응모할 사람(가족 등). 본인이 자기 정보로 응모하는 데 동의한 사람만 저장한다.
 * 내 정보와 같은 항목에, 구분용 id와 관계, 동의를 확인한 날을 더한다.
 */
export type Companion = Profile & { id: string; relation: string; agreedAt: string };

export const PROFILE_LABELS: Record<keyof Profile, string> = {
  name: "이름",
  phone: "휴대폰 번호",
  otherPhones: "다른 휴대폰 번호",
  email: "이메일",
  birth: "생년월일",
  gender: "성별",
  zip: "우편번호",
  address: "주소",
  addressDetail: "상세주소",
  instagram: "인스타그램 아이디",
  youtube: "유튜브 채널명",
};

/**
 * 설명서의 값: 내 정보, 휴대폰 번호 앞·가운데·끝, 확인 화면에서 받은 답, 정해진 글자(퀴즈 정답 등),
 * 동의에 따라 넣는 글자. consent.<번호>:<글자>는 consents[번호]에 체크했을 때만 그 글자를 넣고,
 * 체크하지 않았으면 그 칸을 건너뛴다(예: 선택 동의인 마케팅 수신 질문에 'consent.2:동의함').
 */
export type RecipeValue =
  | `profile.${string}`
  | `phone.${1 | 2 | 3}`
  | `answer.${string}`
  | `text:${string}`
  | `consent.${number}:${string}`;

/** 누를 버튼. 구글 폼처럼 모양이 같은 버튼이 여럿이면 글자까지 맞춘다. */
export type RecipeButton = string | { selector: string; text: string };

/**
 * 채울 칸. selector로 정확히 가리키거나, 로그인해야 보여서 구조를 미리 볼 수 없는 폼은 question에 질문 제목 일부를 적는다.
 * question은 네이버 폼·구글 폼의 질문 묶음 중 제목에 그 글자가 든 것 하나를 찾는다.
 */
export type RecipeField = ({ selector: string } | { question: string }) & {
  value: RecipeValue;
  optional?: boolean;
  /** 목록에서 고르는 칸(네이버 폼 드롭다운 등, role=listbox 안의 role=option). 실행기 DROPDOWN_VERSION부터 */
  dropdown?: true;
  /** 표 문항(행마다 같은 보기를 고르는 질문). 모든 행에서 같은 보기를 고른다. 실행기 GRID_VERSION부터 */
  grid?: true;
  /** 네이버 폼 별점 문항. 손을 뗄 때(mouseup) 고르는 칸이라 실행기 GRID_VERSION부터 */
  star?: true;
};

/** 체크할 칸. text가 있으면 selector에 맞는 것 중 그 글자가 든 것 하나를 고른다(예: label 중 '동의합니다'). */
export type RecipeCheck = { selector: string; text?: string };

/** 응모 화면 하나 */
export type RecipeScreen = {
  /** 응모 칸을 모두 담은 요소. <form>이 아니어도 된다. */
  form: string;
  /** 폼이 바뀌지 않았는지, 지금 어느 화면인지 확인할 문구 */
  expect: { selector: string; text: string }[];
  /**
   * selector가 입력칸이 아니라 질문 묶음(구글 폼의 질문 등)이면, 그 안에서 글자가 같은 선택지를 고르거나 입력칸을 채운다.
   * text:는 퀴즈 정답처럼 정해진 글자를 그대로 넣는다. 사용자가 볼 수 있게 consents에도 적는다.
   * optional은 답이 비었으면 건너뛴다(폼에서도 필수가 아닌 질문만).
   */
  fields: RecipeField[];
  checks: RecipeCheck[];
};

/**
 * 자동 응모 설명서. 공고에 자동 참여 금지 문구가 없고, 본인인증이나 로그인이 없는 폼에만 만든다.
 * 확장 프로그램이 이 내용으로 사용자에게 확인받은 뒤 제출한다.
 */
export type AutoApply = {
  questions: {
    id: string;
    label: string;
    hint: string;
    multiline?: boolean;
    maxLength: number;
    /** 있으면 이 중에서 고른다. 폼의 선택지 글자와 똑같이 적는다. */
    options?: string[];
    /** 비워 둘 수 있는 질문 */
    optional?: boolean;
    /**
     * 성별·연령대·사는 지역·직업·구독 여부처럼 그 사람에 대한 사실을 묻는 질문.
     * 무작위로 고르면 안 되므로, 필수 질문이면 한 번에 응모(묶음)에서 빠진다(src/lib/bulk.ts).
     */
    personal?: boolean;
    /**
     * 주관식 칸에 미리 넣어 둘 글자. {값 이름}을 고른 사람의 값으로 바꾼다(예: '{profile.name} {phone.1}-{phone.2}-{phone.3}').
     * 이름과 전화번호를 한 칸에 받는 폼처럼, 내 정보를 섞어 적어야 하는 칸에 쓴다. 사용자는 확인 화면에서 고칠 수 있다.
     * 이 값을 모르는 예전 앱·확장은 지금처럼 빈 칸으로 보여 준다.
     */
    prefill?: string;
    /**
     * 답변 모음: 기대평·소감·후기·응원 글처럼 정답이 없는 주관식 칸에 쓸 글을 미리 여러 개(20개 정도) 만들어 둔다.
     * 서버가 응모하는 사람마다 하나씩 선착순으로 나눠 줘 같은 글이 두 번 나가지 않는다(/api/answers). 다 쓰면 직접 적게 한다.
     * 글은 서버에만 두고 공개 목록(events.json)에는 pooled만 보낸다. 사실을 묻는 칸(사는 곳·자격·이메일·계정, personal)에는 쓰지 않는다.
     */
    pool?: string[];
    /** 공개 목록에서만: 답변 모음이 있는 칸. 앱이 서버에 글 하나를 받아 채운다. */
    pooled?: true;
  }[];
  /**
   * 폼의 동의 문구를 그대로 옮긴다. 필수 동의는 사용자가 모두 직접 체크해야 응모할 수 있다.
   * optional은 폼에서도 선택인 동의(마케팅 수신 등)다. 체크하지 않아도 응모하고, 폼에 넣으려면 consent.<번호> 값을 쓴다.
   */
  consents: { label: string; detail: string; optional?: boolean }[];
  /** 마지막 화면. 앞 화면이 있으면 pages에 적는다. */
  recipe: RecipeScreen & {
    /** 응모 폼 주소가 이벤트 안내 주소(url)와 다를 때 */
    url?: string;
    /**
     * 마지막 화면 앞의 화면들. 화면마다 expect로 알아보고, 채운 뒤 next를 누른다.
     * 구글 폼처럼 답에 따라 건너뛰는 화면이 있으면, 나올 수 있는 화면을 모두 적는다.
     */
    pages?: (RecipeScreen & { next: RecipeButton })[];
    /** stopBeforeSubmit이면 쓰지 않는다. */
    submit?: RecipeButton;
    /**
     * 채우고 멈추기. 로그인이나 사진 첨부가 필요한 폼은 아는 칸만 채우고 제출은 사용자가 직접 한다.
     * 폼이 로그인 뒤에 나와도 기다렸다가 채운다. 모르는 질문이 있어도 멈추지 않고 사용자에게 맡긴다.
     */
    stopBeforeSubmit?: true;
    /** 제출할 때 페이지가 띄우는 확인 창 문구. 정확히 이 문구일 때만 '확인'을 누른다. */
    confirm?: string;
    /**
     * 이 문구가 보이면 접수된 것으로 본다. 제출 뒤 페이지가 바뀌어도 된다. 없으면 사용자에게 묻는다.
     * fromValue면 text는 값 이름(answer.comment 등)이고, 그 값(내가 쓴 글)이 selector 안에 보이면 접수로 본다(0.9.3부터. 그 전 앱은 못 찾아 1분 뒤 확인해 달라고 한다).
     */
    done?: { selector: string; text: string; fromValue?: boolean };
  };
};

/** 직접 할 일. 팔로우나 이웃 추가처럼 들를 페이지가 있으면 url을 단다. */
export type Task = string | { text: string; url: string };

export type CatalogEvent = {
  id: string;
  title: string;
  host: string;
  /** 공고 원문(블로그 글 등) */
  url: string;
  /** 응모 폼 주소가 공고와 다를 때. 있으면 '응모하러 가기'가 바로 폼을 열고, 공고는 따로 링크한다. */
  applyUrl?: string;
  prize: string;
  /** YYYY-MM-DD, 모르면 빈 문자열 */
  deadline: string;
  /** 마감일의 마감 시각(한국 시간 HH:MM, 예: "18:00"). 없으면 그날 밤 12시까지 받는다. */
  deadlineTime?: string;
  announceDate: string;
  method: Method;
  /** 응모 폼이 요구하는 내 정보 */
  fields: (keyof Profile)[];
  /** 참여 대상 조건. 공고에 있을 때만 적는다. */
  target?: { minAge?: number; regions?: string[] };
  /** 자동 입력으로 끝나지 않아 본인이 직접 해야 하는 일 */
  tasks: Task[];
  auto?: AutoApply;
  /**
   * 직접 응모할 때 앱이 이벤트 페이지 아래에 하나씩 보여 주는 정답.
   * 주관식(댓글, 글자 칸)은 복사 버튼이 붙고, choice(객관식·OX)는 고를 답만 보여 준다.
   * url이 있으면 그 페이지(댓글 등)에서만 보인다.
   */
  answers?: { label: string; text: string; url?: string; choice?: true }[];
  note: string;
  /** 주최 측 원문을 마지막으로 확인한 날 */
  verifiedAt: string;
};

/**
 * 목록 화면이 쓰는 자동 응모 요약. 설명서 전체(AutoApply)는 응모할 때 앱이 events.json에서 받으므로,
 * 화면에는 버튼과 한 번에 응모를 고르는 데 필요한 것만 보낸다(src/lib/event-list.ts).
 */
export type AutoSummary = {
  /** 이 설명서를 처리할 수 있는 실행기의 최소 버전(requiredRunner) */
  runner: number[];
  /** 채우고 멈추기: 아는 칸만 채우고 제출은 사용자가 한다 */
  fillOnly: boolean;
  /** 직접 답할 칸을 받지 못하는 예전 앱도 한 번에 응모에 넣을 수 있는지 */
  bulkWithoutInputs: boolean;
  /** 한 번에 응모 전에 직접 답할 칸이 있는지 */
  bulkInputs: boolean;
  /** 답변 모음(선착순으로 나눠 주는 글)이 있는 칸이 있는지 */
  pooled?: true;
  /** 접수됐을 때 보이는 문구 */
  done?: { selector: string; text: string; fromValue?: boolean };
};

/** 화면에 보내는 이벤트. auto는 요약만 담는다. */
export type ListEvent = Omit<CatalogEvent, "auto"> & { auto?: AutoSummary };

/** 이벤트별 응모 상태와 마지막으로 바꾼 시각(ms) */
export type Records = Record<string, { status: Status; at: number }>;

export type EventItem = ListEvent & { status: Status };
