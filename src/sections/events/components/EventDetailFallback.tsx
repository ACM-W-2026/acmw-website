import { EventsShell } from "./EventsShell";
import { SectionBar } from "./SectionBar";

/** Skeleton shown while an event page streams in. Mirrors EventDetail's two columns to avoid layout shift. */
export function EventDetailFallback() {
  const bar = "rounded-md bg-(--ev-raised) motion-safe:animate-pulse";
  return (
    <EventsShell>
      <SectionBar back={{ href: "/events", label: "Back to Events" }} crumbs={[{ label: "Events", href: "/events" }, { label: "Loading" }]} />
      <main id="main-content" aria-busy="true" className="ev-wrap pt-10 sm:pt-14">
        <p className="sr-only" role="status">Loading event</p>
        <div aria-hidden className="grid gap-10 md:grid-cols-[minmax(0,20rem)_1fr] md:gap-14">
          <div className={`${bar} aspect-square rounded-2xl`} />
          <div className="space-y-5">
            <div className={`${bar} h-6 w-40`} />
            <div className={`${bar} h-16 w-3/4`} />
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className={`${bar} size-12`} />
                <div className={`${bar} h-4 w-48`} />
              </div>
            ))}
            <div className={`${bar} h-24 w-full rounded-2xl`} />
          </div>
        </div>
      </main>
    </EventsShell>
  );
}
