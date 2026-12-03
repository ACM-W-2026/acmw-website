import { registrationState } from "../define";
import { getOngoingProgrammes, getPastEvents, getUpcomingEvents } from "../lib";
import type { SectionShellProps } from "../types";
import { EventCards } from "./EventCards";
import { EventReel, type ReelItem } from "./EventReel";
import { EventsShell } from "./EventsShell";
import { Icon } from "./Icon";
import { focusRing } from "./primitives";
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
        {/* ---------- Hero ---------- */}
        <header className="ev-wrap pt-14 pb-14 text-center sm:pt-20">
          <p className="ev-mono ev-in text-[0.75rem] tracking-[0.18em] text-(--ev-pink-soft) uppercase">
            <span aria-hidden className="mr-2 inline-block size-1.5 -translate-y-px rounded-full bg-(--ev-pink)" />
            SSN ACM-W · Events &amp; Experiences
          </p>
          <h1 className="ev-display ev-in mx-auto mt-6 max-w-[14ch] text-[clamp(3.25rem,8.5vw,7.5rem)] leading-[0.92] tracking-[-0.02em]" style={{ ["--ev-delay" as string]: "0.05s" }}>
            Where the thread <em className="text-(--ev-pink-soft)">comes together</em>
          </h1>
          <p className="ev-in mx-auto mt-7 max-w-[46ch] text-[1.1rem] leading-relaxed text-(--ev-muted)" style={{ ["--ev-delay" as string]: "0.1s" }}>
            Hackathons, contests, talks and workshops, made by and for women in computing at SSN.
          </p>
          <div className="ev-in mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-3" style={{ ["--ev-delay" as string]: "0.15s" }}>
            <a
              href="#ev-upcoming"
              className={`group inline-flex min-h-12 items-center gap-3 rounded-full bg-(--ev-pink-strong) px-7 font-medium text-white transition-colors hover:bg-(--ev-accent-strong) ${focusRing}`}
            >
              {upcoming.length ? "See what’s on" : "What’s next"}
              <Icon name="arrow-right" className="rotate-90 transition-transform group-hover:translate-y-0.5" />
            </a>
            <a href="#ev-all" className={`ev-underline rounded-sm text-[0.95rem] text-(--ev-muted) hover:text-(--ev-accent) ${focusRing}`}>
              Browse the archive
            </a>
          </div>
          <dl className="ev-mono ev-in mx-auto mt-12 flex w-fit gap-10 text-[0.72rem] tracking-[0.14em] uppercase" style={{ ["--ev-delay" as string]: "0.2s" }}>
            {[
              ["Upcoming", upcoming.length],
              ["Past", past.length],
              ["Ongoing", ongoing.length],
            ].map(([label, n]) => (
              <div key={label} className="flex flex-col-reverse items-center gap-1">
                <dt className="text-(--ev-faint)">{label}</dt>
                <dd className="ev-display text-3xl tracking-normal text-(--ev-text) normal-case">{String(n).padStart(2, "0")}</dd>
              </div>
            ))}
          </dl>
        </header>

        {/* ---------- Curved reel ---------- */}
        <EventReel items={reel} />

        {/* ---------- Archive ---------- */}
        <EventCards upcoming={upcoming} past={past} ongoing={ongoing} openIds={openIds} />
      </main>
    </EventsShell>
  );
}
