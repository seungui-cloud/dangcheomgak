import type { CatalogEvent } from "./types";

/**
 * 경품 종류. 이벤트를 올릴 때 따로 적지 않고 경품 문구에서 찾아낸다.
 * 공공기관·기업 SNS 이벤트 경품은 대부분 모바일 쿠폰이라, '어디서 쓰는지'로 나눈다.
 * 한 이벤트가 여러 종류에 들 수 있다(예: 커피·제과 상품권). 종류를 못 찾으면(소정의 상품 등) 분류 없이 🎁로 보인다.
 */
export const PRIZE_KINDS = [
  {
    id: "cafe",
    emoji: "☕",
    label: "카페·디저트",
    words: ["커피", "아메리카노", "라떼", "스타벅스", "투썸", "이디야", "메가커피", "컴포즈", "빽다방", "카페",
      "베이커리", "제과", "케이크", "파리바게뜨", "뚜레쥬르", "아이스박스", "아이스크림", "배스킨", "디저트", "도넛", "던킨"],
  },
  { id: "store", emoji: "🏪", label: "편의점", words: ["편의점", "GS25", "CU ", "CU모바일", "세븐일레븐", "이마트24"] },
  {
    id: "food",
    emoji: "🍗",
    label: "치킨·외식",
    words: ["치킨", "BBQ", "교촌", "bhc", "굽네", "피자", "버거", "맥도날드", "롯데리아", "맘스터치", "외식", "식사권"],
  },
  { id: "point", emoji: "💳", label: "페이·포인트", words: ["네이버페이", "카카오페이", "토스포인트", "포인트", "페이 "] },
  { id: "voucher", emoji: "🎫", label: "상품권", words: ["상품권", "온누리", "지역사랑", "기프트카드", "금액권", "예매권"] },
  { id: "cash", emoji: "💰", label: "상금", words: ["상금", "현금", "시상금", "장학금"] },
  {
    id: "goods",
    emoji: "📦",
    label: "실물 경품",
    words: ["갤럭시", "아이패드", "에어팟", "노트북", "태블릿", "이어폰", "굿즈", "기념품", "달력", "도서", "텀블러",
      "에코백", "선물세트", "특산물", "한우", "쌀 "],
  },
] as const;

export type PrizeKind = (typeof PRIZE_KINDS)[number]["id"];

/** 경품 문구 앞에 붙이는 그림. 여러 종류면 문구에서 먼저 나오는 경품(대개 대표 경품), 못 찾으면 선물 상자 */
export function prizeEmoji(event: Pick<CatalogEvent, "prize">): string {
  const text = `${event.prize} `;
  let best: { at: number; emoji: string } | null = null;
  for (const { emoji, words } of PRIZE_KINDS) {
    for (const word of words) {
      const at = text.indexOf(word);
      if (at >= 0 && (!best || at < best.at)) best = { at, emoji };
    }
  }
  return best?.emoji ?? "🎁";
}

/** 'GS25 모바일 상품권', '커피·제과 상품권'처럼 특정 가게에서만 쓰는 상품권은 그 가게 종류로만 본다. */
const PLACE_WORDS = PRIZE_KINDS.filter(({ id }) => ["cafe", "store", "food"].includes(id)).flatMap(({ words }) => [...words]);

function hasGeneralVoucher(text: string, words: readonly string[]) {
  return words.some((word) => {
    for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + 1)) {
      const before = text.slice(Math.max(0, at - 12), at);
      if (!PLACE_WORDS.some((place) => before.includes(place.trim()))) return true;
    }
    return false;
  });
}

export function prizeKinds(event: Pick<CatalogEvent, "prize">): PrizeKind[] {
  const text = `${event.prize} `;
  return PRIZE_KINDS.filter(({ id, words }) =>
    id === "voucher" ? hasGeneralVoucher(text, words) : words.some((word) => text.includes(word)),
  ).map(({ id }) => id);
}
