import type { Metadata } from "next";
import { ProfileForm } from "@/components/profile-form";
import { TransferPanel } from "@/components/transfer";
import { getCatalog } from "@/server/catalog";

export const metadata: Metadata = { title: "내 정보" };

export default async function ProfilePage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">내 정보</h1>
      <p className="mt-1 max-w-prose text-sub">
        응모 폼에 채울 정보예요. 서버로 보내지 않고 이 기기에만 저장하니, 여럿이 함께 쓰는 기기에서는 저장하지
        마세요.
      </p>
      <ProfileForm
        catalog={(await getCatalog()).map(({ id, fields, target, deadline, deadlineTime }) => ({
          id,
          fields,
          target,
          deadline,
          deadlineTime,
        }))}
      />
      <TransferPanel />
    </>
  );
}
