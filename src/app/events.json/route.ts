import { getCatalog } from "@/server/catalog";

/** 확장 프로그램이 새 이벤트 확인과 자동 응모에 쓰는 공개 목록. 개인정보는 주고받지 않는다. */
export async function GET() {
  return Response.json(
    (await getCatalog()).map(({ id, title, host, url, deadline, fields, auto }) => ({ id, title, host, url, deadline, fields, auto })),
  );
}
