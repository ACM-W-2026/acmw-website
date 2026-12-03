import { getOngoingProgrammes, getPastEvents, getUpcomingEvents } from "../lib";
import type { SectionShellProps } from "../types";
import { EventCards } from "./EventCards";
import { EventsShell } from "./EventsShell";
import { EventTimeline } from "./EventTimeline";
import { SectionBar } from "./SectionBar";

/**
 * Root of the Events & Experiences section.
 * Rendered by /events directly, or by the global mosaic shell when the
 * Events region is expanded (which passes onMinimize).
 */
export function EventsSection({ onMinimize }: SectionShellProps) {
  const upcoming = getUpcomingEvents(); // soonest first
  const past = getPastEvents(); // newest first
  const ongoing = getOngoingProgrammes();

  return (
    <EventsShell>
      <SectionBar crumbs={[{ label: "Events & Experiences" }]} onMinimize={onMinimize} />
      <main id="main-content">
        <header className="ev-wrap grid gap-6 pt-14 pb-12 sm:pt-20 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="ev-mono ev-in text-[0.75rem] tracking-[0.14em] text-(--ev-pink-soft) uppercase">
              <span aria-hidden className="mr-2 inline-block size-1.5 -translate-y-px rounded-full bg-(--ev-pink)" />
              SSN ACM-W
            </p>
            <h1 className="ev-display ev-in mt-3 text-[clamp(3.25rem,8vw,6.5rem)] leading-[0.92]">
              Events &amp; <em className="text-(--ev-pink-soft)">Experiences</em>
            </h1>
          </div>
          <div className="ev-in md:col-span-5" style={{ ["--ev-delay" as string]: "0.08s" }}>
            <p className="max-w-[44ch] leading-relaxed text-(--ev-muted)">
              Hackathons, contests, talks and workshops, strung on one thread. Pull it to travel through them, or browse
              them all below.
            </p>
            <dl className="ev-mono mt-6 flex gap-8 border-t border-(--ev-rule) pt-5 text-[0.72rem] tracking-[0.12em] uppercase">
              {[
                ["Past", past.length],
                ["Ongoing", ongoing.length],
                ["Upcoming", upcoming.length],
              ].map(([label, n]) => (
                <div key={label} className="flex flex-col-reverse gap-1">
                  <dt className="text-(--ev-faint)">{label}</dt>
                  <dd className="ev-display text-3xl tracking-normal text-(--ev-text) normal-case">{String(n).padStart(2, "0")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </header>
        <EventTimeline past={[...past].reverse()} upcoming={upcoming} />
        <EventCards upcoming={upcoming} past={past} ongoing={ongoing} />
      </main>
    </EventsShell>
  );
}
