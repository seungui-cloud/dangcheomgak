import type { Metadata } from "next";
import { AdminPanel } from "@/components/admin/admin-panel";

export const metadata: Metadata = { title: "관리", robots: { index: false, follow: false } };

/** 이벤트를 배포 없이 고치는 관리 화면. 관리자 카카오 계정(ADMIN_KAKAO_IDS)만 쓸 수 있고, PC 브라우저에서도 열린다. */
export default function AdminPage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">이벤트 관리</h1>
      <AdminPanel />
    </>
  );
}
