import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { EventDetail } from "@/components/event-detail";
import { PublicEventDetail } from "@/components/public-view";
import { toListEvent } from "@/lib/event-list";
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

export default function EventPage({ params }: PageProps<"/events/[id]">) {
  return (
    <Suspense fallback={<p className="py-16 text-center text-sub">이벤트를 불러오는 중이에요.</p>}>
      <EventContent params={params} />
    </Suspense>
  );
}

/** 앱 안에서는 응모까지 되는 상세, 앱 밖 브라우저에서는 색인되는 읽기전용 상세를 보여 준다(src/proxy.ts). */
async function EventContent({ params }: { params: PageProps<"/events/[id]">["params"] }) {
  await connection();
  const event = await findEvent((await params).id);
  if (!event) notFound();
  const isApp = ((await headers()).get("user-agent") ?? "").includes("DangcheomgakApp");
  if (!isApp) return <PublicEventDetail event={event} />;
  return (
    <>
      <Link href="/" className="link inline-flex min-h-11 items-center text-sm font-semibold text-sub">
        ‹ 이벤트 목록
      </Link>
      <EventDetail event={toListEvent(event)} />
    </>
  );
}
