import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventDetail } from "@/components/event-detail";
import { getCatalog } from "@/server/catalog";

const findEvent = async (id: string) => (await getCatalog()).find((event) => event.id === id);

/** 빌드할 때 아는 이벤트는 미리 만들고, 나중에 DB로 올린 이벤트는 처음 열 때 만든다. */
export async function generateStaticParams() {
  return (await getCatalog()).map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/events/[id]">): Promise<Metadata> {
  const event = await findEvent((await params).id);
  return { title: event?.title ?? "이벤트" };
}

/** 주소의 id는 Suspense 안에서 읽는다. 그래야 모든 상세 링크가 같은 껍데기를 미리 받아 바로 열린다. */
export default function EventPage({ params }: PageProps<"/events/[id]">) {
  return (
    <>
      <Link href="/" className="link inline-flex min-h-11 items-center text-sm font-semibold text-sub">
        ‹ 이벤트 목록
      </Link>
      <Suspense fallback={<p className="py-16 text-center text-sub">이벤트를 불러오는 중이에요.</p>}>
        <EventContent params={params} />
      </Suspense>
    </>
  );
}

async function EventContent({ params }: { params: PageProps<"/events/[id]">["params"] }) {
  const event = await findEvent((await params).id);
  if (!event) notFound();
  return <EventDetail event={event} />;
}
