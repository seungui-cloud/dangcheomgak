import { CATALOG } from "@/data/events";

/** 확장 프로그램이 새 이벤트를 확인할 때 읽는 공개 목록. 개인정보는 주고받지 않는다. */
export function GET() {
  return Response.json(CATALOG.map(({ id, title, deadline }) => ({ id, title, deadline })));
}
