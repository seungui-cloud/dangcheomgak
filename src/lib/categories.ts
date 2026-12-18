import type { CatalogEvent } from "./types";

/**
 * 경품 종류. 이벤트를 올릴 때 따로 적지 않고 경품 문구에서 찾아낸다.
 * 한 이벤트가 여러 종류에 들 수 있다(예: 커피·제과 상품권).
 */
export const PRIZE_KINDS = [
  { id: "coffee", emoji: "☕", label: "커피", words: ["커피", "아메리카노", "스타벅스", "투썸", "이디야", "메가커피", "카페"] },
  { id: "pay", emoji: "💳", label: "네이버페이·포인트", words: ["네이버페이", "카카오페이", "포인트", "페이 "] },
  { id: "voucher", emoji: "🎫", label: "상품권", words: ["상품권", "문화상품권", "온누리"] },
  { id: "cash", emoji: "💰", label: "상금", words: ["상금", "현금"] },
  { id: "store", emoji: "🏪", label: "편의점", words: ["편의점", "GS25", "CU ", "세븐일레븐", "이마트24"] },
  { id: "chicken", emoji: "🍗", label: "치킨", words: ["치킨", "BBQ", "교촌", "bhc"] },
  { id: "pizza", emoji: "🍕", label: "피자·버거", words: ["피자", "버거", "맥도날드", "롯데리아"] },
  { id: "dessert", emoji: "🍰", label: "빵·디저트", words: ["베이커리", "제과", "케이크", "파리바게뜨", "뚜레쥬르", "아이스박스", "아이스크림", "배스킨"] },
  { id: "delivery", emoji: "🛵", label: "배달", words: ["배달의민족", "배민", "요기요", "쿠팡이츠"] },
  { id: "culture", emoji: "🎬", label: "문화", words: ["영화", "공연", "도서", "CGV", "메가박스", "롯데시네마", "달력"] },
  { id: "device", emoji: "📱", label: "전자기기", words: ["갤럭시", "아이패드", "에어팟", "노트북", "태블릿", "이어폰"] },
] as const;

export type PrizeKind = (typeof PRIZE_KINDS)[number]["id"];

/** 경품 문구 앞에 붙이는 그림. 여러 종류면 처음 찾은 것, 못 찾으면 선물 상자 */
export function prizeEmoji(event: Pick<CatalogEvent, "prize">): string {
  const [first] = prizeKinds(event);
  return PRIZE_KINDS.find(({ id }) => id === first)?.emoji ?? "🎁";
}

export function prizeKinds(event: Pick<CatalogEvent, "prize">): PrizeKind[] {
  const text = `${event.prize} `;
  return PRIZE_KINDS.filter(({ words }) => words.some((word) => text.includes(word))).map(({ id }) => id);
}
