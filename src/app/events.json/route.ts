import type { AutoApply } from "@/lib/types";
import { getCatalog } from "@/server/catalog";

/** 답변 모음의 글은 서버에만 둔다. 공개 목록에는 모음이 있다는 표시(pooled)만 보낸다(/api/answers가 하나씩 나눠 준다). */
const hidePools = (auto: AutoApply | undefined): AutoApply | undefined =>
  auto && {
    ...auto,
    questions: auto.questions.map(({ pool, ...question }) => (pool?.length ? { ...question, pooled: true as const } : question)),
  };

/**
 * 확장 프로그램과 앱이 새 이벤트 확인, 자동 응모, 떠 있는 정답 창에 쓰는 공개 목록. 개인정보는 주고받지 않는다.
 * 앱은 applyUrl과 answers로 지금 연 페이지에 맞는 정답을 찾는다. 한 번에 응모 확인 화면은 제목과 경품(prize)을 보여 준다.
 * 확인 화면은 tasks 중 주소가 있는 것(채널 구독, 팔로우 등)을 '응모 전에 먼저 해 주세요'로 보여 준다.
 * 답변 모음(pool)은 글을 빼고 pooled만 남긴다.
 */
export async function GET() {
  return Response.json(
    (await getCatalog()).map(({ id, title, host, prize, url, applyUrl, deadline, deadlineTime, fields, auto, answers, tasks }) => ({
      id, title, host, prize, url, applyUrl, deadline, deadlineTime, fields, auto: hidePools(auto), answers,
      tasks: tasks.filter((task) => typeof task === "object"),
    })),
  );
}
