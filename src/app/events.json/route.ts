import { getCatalog } from "@/server/catalog";

/**
 * 확장 프로그램과 앱이 새 이벤트 확인, 자동 응모, 떠 있는 정답 창에 쓰는 공개 목록. 개인정보는 주고받지 않는다.
 * 앱은 applyUrl과 answers로 지금 연 페이지에 맞는 정답을 찾는다. 한 번에 응모 확인 화면은 제목과 경품(prize)을 보여 준다.
 */
export async function GET() {
  return Response.json(
    (await getCatalog()).map(({ id, title, host, prize, url, applyUrl, deadline, deadlineTime, fields, auto, answers }) => ({
      id, title, host, prize, url, applyUrl, deadline, deadlineTime, fields, auto, answers,
    })),
  );
}
