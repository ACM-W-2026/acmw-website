import Link from "next/link";
import { EventsShell, SectionBar } from "@/sections/events";

export default function EventNotFound() {
  return (
    <EventsShell>
      <SectionBar back={{ href: "/events", label: "Back to Events" }} crumbs={[{ label: "Events", href: "/events" }, { label: "Not found" }]} />
      <main id="main-content" className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-5 py-32 sm:px-8">
        <p className="text-[0.95rem] text-(--ev-pink-soft)">Error 404</p>
        <h1 className="ev-display text-5xl leading-tight sm:text-6xl">This thread doesn’t lead to an event.</h1>
        <p className="text-lg text-(--ev-muted)">The link may be mistyped, or the event may have moved.</p>
        <Link
          href="/events"
          className="inline-flex min-h-11 items-center rounded-full border border-(--ev-rule-strong) px-6 text-sm font-semibold transition-colors hover:border-(--ev-pink) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--ev-blue)"
        >
          See all events
        </Link>
      </main>
    </EventsShell>
  );
}
