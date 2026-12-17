import { EventBoard } from "@/components/event-board";
import { CATALOG } from "@/data/events";

export default function HomePage() {
  return <EventBoard catalog={CATALOG} />;
}
