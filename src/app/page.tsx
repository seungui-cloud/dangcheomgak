import { EventBoard } from "@/components/event-board";
import { getCatalog } from "@/server/catalog";

export default async function HomePage() {
  return <EventBoard catalog={await getCatalog()} />;
}
