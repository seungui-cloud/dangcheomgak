import { connection, type NextRequest } from "next/server";
import { adminKakaoIds, getKakaoId } from "@/server/admin";
import { hasDatabase } from "@/server/db";

/**
 * 관리 화면이 처음에 묻는다: 로그인했는지, 관리자인지.
 * 관리자가 아니면 자기 카카오 회원번호를 보여 줘서 ADMIN_KAKAO_IDS에 넣을 수 있게 한다(본인 것만 보인다).
 */
export async function GET(request: NextRequest) {
  // 로그인 상태는 요청마다 다르다. DB가 없는 빌드에서도 미리 만들어 두지 않게 한다.
  await connection();
  const headers = { "cache-control": "no-store" };
  if (!hasDatabase()) return Response.json({ ready: false, loggedIn: false, admin: false }, { headers });
  const kakaoId = await getKakaoId(request);
  if (kakaoId === null) return Response.json({ ready: true, loggedIn: false, admin: false }, { headers });
  const admin = adminKakaoIds().includes(kakaoId);
  return Response.json({ ready: true, loggedIn: true, admin, kakaoId: admin ? undefined : kakaoId }, { headers });
}
