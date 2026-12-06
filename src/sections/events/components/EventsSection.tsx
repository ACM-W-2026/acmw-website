import { registrationState } from "../define";
import { getOngoingProgrammes, getPastEvents, getUpcomingEvents } from "../lib";
import type { SectionShellProps } from "../types";
import { EventCards } from "./EventCards";
import { EventReel, type ReelItem } from "./EventReel";
import { EventsShell } from "./EventsShell";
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

  // Worked out once, on the server, so the page never disagrees with itself.
  const openIds = [...upcoming, ...past, ...ongoing].filter((e) => registrationState(e) === "open").map((e) => e.id);
  const isOpen = (id: string) => openIds.includes(id);

  const reel: ReelItem[] = [
    ...(upcoming.length ? [] : [{ next: true } as const]),
    ...[...upcoming, ...past, ...ongoing].map((event) => ({ event, registrationOpen: isOpen(event.id) })),
  ];

  return (
    <EventsShell arrive>
      <SectionBar crumbs={[{ label: "Events & Experiences" }]} onMinimize={onMinimize} />
      <main id="main-content">
        {/* ---------- Title: one line, then the reel ---------- */}
        <header className="ev-wrap pt-8 pb-6 text-center sm:pt-10 sm:pb-8">
          <h1 className="ev-display ev-in text-[clamp(2.25rem,4.5vw,3.75rem)] leading-none tracking-[-0.01em] text-(--ev-text) italic">
            Events &amp; Experiences
          </h1>
        </header>

        {/* ---------- Curved reel ---------- */}
        <EventReel items={reel} />

        {/* ---------- Archive ---------- */}
        <EventCards upcoming={upcoming} past={past} ongoing={ongoing} openIds={openIds} />
      </main>
    </EventsShell>
  );
}
