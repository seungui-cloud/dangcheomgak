"use client";

import { useProfile, useRecords } from "@/lib/store";
import type { CatalogEvent } from "@/lib/types";
import { EventTicket } from "./event-ticket";

/** 이벤트 상세: 정답, 응모 조건, 응모 버튼을 모두 보여 준다. */
export function EventDetail({ event }: { event: CatalogEvent }) {
  const records = useRecords();
  const profile = useProfile();
  return (
    <>
      {!records || profile === undefined ? (
        <p className="py-16 text-center text-sub">이벤트를 불러오는 중이에요.</p>
      ) : (
        <div className="mt-1">
          <EventTicket event={{ ...event, status: records[event.id]?.status ?? "todo" }} profile={profile} />
        </div>
      )}
    </>
  );
}
