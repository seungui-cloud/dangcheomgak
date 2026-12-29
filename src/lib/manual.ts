import type { ListEvent } from "./types";

/**
 * 직접 응모하러 갈 때 남기는 표시. 앱(0.8.1부터)이 이벤트 페이지를 열 때 내 정보와 함께 읽어,
 * 페이지에 접수 안내가 보이면 그 사람의 응모 기록을 '응모함'으로 바꾼다.
 * 개인정보는 담지 않는다: 기록 열쇠(이벤트 id, 다른 사람이면 :사람 id), 연 주소, 시각, 접수 안내 문구뿐이다.
 */
export const MANUAL_KEY = "dangcheomgak.manual";

export type ManualApply = {
  key: string;
  url: string;
  at: number;
  /** 이 중 하나가 화면에 보이면 접수된 것으로 본다. 구글 폼의 응답 기록 화면(/formResponse)은 앱이 따로 알아본다. */
  done: { selector: string; text: string }[];
};

/** 네이버 폼이 접수 뒤 기본으로 보여 주는 문구. 폼마다 바꿀 수 있어, 설명서에 적힌 문구가 있으면 그것도 본다. */
const NAVER_DONE = { selector: "body", text: "답변이 제출되었습니다" };

export function doneMarkers(event: Pick<ListEvent, "auto">, url: string): ManualApply["done"] {
  const markers: ManualApply["done"] = [];
  const recipeDone = event.auto?.done;
  // 내가 쓴 글이 보이면 접수로 보는 표시(fromValue)는 직접 응모에서는 쓸 수 없다.
  if (recipeDone && !recipeDone.fromValue) markers.push({ selector: recipeDone.selector, text: recipeDone.text });
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {}
  if (host === "form.naver.com" && !markers.some((marker) => marker.text === NAVER_DONE.text)) markers.push(NAVER_DONE);
  return markers;
}

export function noteManualApply(event: Pick<ListEvent, "auto">, key: string, url: string) {
  const note: ManualApply = { key, url, at: Date.now(), done: doneMarkers(event, url) };
  try {
    localStorage.setItem(MANUAL_KEY, JSON.stringify(note));
  } catch {}
}
