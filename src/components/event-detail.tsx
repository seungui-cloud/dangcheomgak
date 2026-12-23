"use client";

import { usePeople } from "@/lib/people";
import { choosePerson, recordKey, useRecords } from "@/lib/store";
import type { CatalogEvent } from "@/lib/types";
import { EventTicket } from "./event-ticket";
import { ReportEventProblem } from "./report";

/** 이벤트 상세: 정답, 응모 조건, 응모 버튼. 함께 응모할 사람이 있으면 사람마다 응모했는지 보여 주고 골라 응모한다. */
export function EventDetail({ event }: { event: CatalogEvent }) {
  const records = useRecords();
  const loaded = usePeople();
  if (!records || !loaded) return <p className="py-16 text-center text-sub">이벤트를 불러오는 중이에요.</p>;

  const { people, current } = loaded;
  const statusOf = (personId: string) => records[recordKey(event.id, personId)]?.status ?? "todo";
  return (
    <div className="mt-1">
      {people.length > 1 && (
        <div className="mb-3">
          <p className="mb-1.5 text-sm font-semibold text-sub">누구로 응모할까요?</p>
          <div role="group" aria-label="누구로 응모할까요" className="flex flex-wrap gap-1.5">
            {people.map((person) => {
              const done = statusOf(person.id) !== "todo";
              const on = person.id === current.id;
              return (
                <button
                  key={person.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => choosePerson(person.id)}
                  className={`inline-flex min-h-10 items-center gap-1 rounded-full border px-3.5 text-sm font-bold ${
                    on ? "border-ink bg-ink text-white" : "border-line bg-card"
                  }`}
                >
                  {person.label}
                  <span className={on ? "font-normal" : done ? "font-normal text-ok" : "font-normal text-sub"}>
                    {done ? "✓ 응모함" : "아직"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      <EventTicket
        event={{ ...event, status: statusOf(current.id) }}
        profile={current.profile}
        personId={current.id}
      />
      <ReportEventProblem event={event} />
    </div>
  );
}
