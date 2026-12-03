"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { ANNOUNCEMENT_CHANNELS } from "../data";
import { formatEventDate, KIND_LABEL } from "../lib";
import type { EventRecord } from "../types";
import { EventMedia } from "./EventMedia";
import { StatusChip } from "./EventTile";
import { Icon } from "./Icon";
import { focusRing, KIND_DOT, OutLink, ReportLink } from "./primitives";

type Filter = "all" | "upcoming" | "past" | "ongoing";

/**
 * The archive, in clear groups: Upcoming → Past (newest first) → Ongoing.
 * Filters narrow to one group; "All" shows each under its own label.
 */
export function EventCards({ upcoming, past, ongoing }: { upcoming: EventRecord[]; past: EventRecord[]; ongoing: EventRecord[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const statusId = useId();
  const counts = { all: upcoming.length + past.length + ongoing.length, upcoming: upcoming.length, past: past.length, ongoing: ongoing.length };
  const show = (f: Exclude<Filter, "all">) => filter === "all" || filter === f;
  const shownCount = filter === "all" ? counts.all : counts[filter];

  return (
    <section aria-labelledby="ev-all" className="ev-wrap pt-28 pb-32">
      <div className="flex flex-col gap-6 border-b border-(--ev-rule) pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="ev-mono text-[0.75rem] tracking-[0.14em] text-(--ev-pink-soft) uppercase">
            <span aria-hidden className="mr-2 inline-block size-1.5 -translate-y-px rounded-full bg-(--ev-pink)" />
            Archive
          </p>
          <h2 id="ev-all" className="ev-display mt-2 text-5xl sm:text-6xl">
            All events
          </h2>
        </div>
        <div role="group" aria-label="Filter events" aria-describedby={statusId} className="flex flex-wrap gap-2">
          {(["all", "upcoming", "past", "ongoing"] as Filter[]).map((f) => {
            const on = filter === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f)}
                className={`ev-mono inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-[0.75rem] tracking-[0.1em] uppercase transition-colors ${focusRing} ${
                  on ? "border-(--ev-pink) bg-(--ev-pink)/15 text-(--ev-text)" : "border-(--ev-rule-strong) text-(--ev-muted) hover:border-(--ev-accent) hover:text-(--ev-accent)"
                }`}
              >
                {f}
                <span className={on ? "text-(--ev-pink-soft)" : "text-(--ev-faint)"}>{counts[f]}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p id={statusId} role="status" className="sr-only">
        Showing {shownCount} {shownCount === 1 ? "event" : "events"}
      </p>

      <div className="space-y-16 pt-12">
        {show("upcoming") && (
          <Group label="Upcoming" count={upcoming.length}>
            {upcoming.length ? (
              <ul className="grid gap-5 lg:grid-cols-2">
                {upcoming.map((e) => (
                  <WideCard key={e.id} event={e} />
                ))}
              </ul>
            ) : (
              <div className="flex flex-col gap-4 rounded-3xl border border-dashed border-(--ev-rule-strong) px-7 py-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-(--ev-muted)">
                  <span className="text-(--ev-text)">Nothing scheduled right now.</span> Registrations open on our channels first.
                </p>
                <ul className="flex gap-6 text-[0.95rem]">
                  {ANNOUNCEMENT_CHANNELS.map((c) => (
                    <li key={c.label}>
                      <OutLink href={c.href}>{c.label}</OutLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Group>
        )}

        {show("past") && past.length > 0 && (
          <Group label="Past" count={past.length}>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {past.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </ul>
          </Group>
        )}

        {show("ongoing") && ongoing.length > 0 && (
          <Group label="Ongoing" count={ongoing.length}>
            <ul className="grid gap-5">
              {ongoing.map((e) => (
                <WideCard key={e.id} event={e} />
              ))}
            </ul>
          </Group>
        )}
      </div>
    </section>
  );
}

function Group({ label, count, children }: { label: string; count: number; children: ReactNode }) {
  return (
    <section>
      <h3 className="ev-mono mb-5 flex items-center gap-3 text-[0.75rem] tracking-[0.14em] text-(--ev-muted) uppercase">
        {label}
        <span className="text-(--ev-faint)">{String(count).padStart(2, "0")}</span>
        <span aria-hidden className="h-px flex-1 bg-(--ev-rule)" />
      </h3>
      {children}
    </section>
  );
}

function Meta({ event }: { event: EventRecord }) {
  return (
    <p className="ev-mono flex flex-wrap items-center gap-x-2 text-[0.72rem] tracking-[0.12em] uppercase">
      <span aria-hidden className={`size-1.5 rounded-full ${KIND_DOT[event.kind]}`} />
      <span className="text-(--ev-muted)">{KIND_LABEL[event.kind]}</span>
      <span aria-hidden className="text-(--ev-faint)">/</span>
      <span className="text-(--ev-pink-soft)">{formatEventDate(event)}</span>
    </p>
  );
}

function TitleLink({ event }: { event: EventRecord }) {
  return (
    <Link
      href={`/events/${event.slug}`}
      className={`rounded-sm transition-colors group-hover:text-(--ev-accent) after:absolute after:inset-0 after:content-[''] ${focusRing}`}
    >
      {event.title}
    </Link>
  );
}

function Footer({ event }: { event: EventRecord }) {
  return (
    <div className="mt-auto flex items-center justify-between gap-4 border-t border-(--ev-rule) pt-4">
      {event.report ? (
        <span className="relative z-10">
          <ReportLink report={event.report} label="Report" />
        </span>
      ) : (
        <span className="ev-mono text-[0.72rem] tracking-[0.12em] text-(--ev-faint) uppercase">{event.venue ?? event.format}</span>
      )}
      <span aria-hidden className="grid size-9 place-items-center rounded-full border border-(--ev-rule-strong) text-(--ev-muted) transition-all duration-300 group-hover:border-(--ev-accent) group-hover:bg-(--ev-accent-strong) group-hover:text-white">
        <Icon name="arrow-up-right" size={16} />
      </span>
    </div>
  );
}

const cardShell =
  "group relative overflow-hidden rounded-3xl border border-(--ev-rule) bg-(--ev-surface)/60 transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-(--ev-accent)/50 motion-reduce:hover:translate-y-0";

function EventCard({ event }: { event: EventRecord }) {
  return (
    <li data-pixel-host className={`flex flex-col ${cardShell}`}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <EventMedia event={event} sizes="(min-width: 1024px) 23rem, (min-width: 640px) 45vw, 100vw" />
        <span className="absolute top-4 right-4 z-10 rounded-full bg-(--ev-bg)/75 backdrop-blur-sm">
          <StatusChip status={event.status} />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <Meta event={event} />
        <h4 className="ev-display text-[2rem] leading-[1.02]">
          <TitleLink event={event} />
        </h4>
        <p className="line-clamp-3 text-[0.95rem] leading-relaxed text-(--ev-muted)">{event.summary}</p>
        <Footer event={event} />
      </div>
    </li>
  );
}

/** Horizontal card for upcoming events and ongoing programmes. */
function WideCard({ event }: { event: EventRecord }) {
  return (
    <li data-pixel-host className={`grid sm:grid-cols-[minmax(0,2fr)_3fr] ${cardShell}`}>
      <div className="relative aspect-[16/10] overflow-hidden sm:aspect-auto sm:min-h-[15rem]">
        <EventMedia event={event} sizes="(min-width: 640px) 28rem, 100vw" />
      </div>
      <div className="flex flex-col gap-3 p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <Meta event={event} />
          <StatusChip status={event.status} />
        </div>
        <h4 className="ev-display text-[2.25rem] leading-[1.02]">
          <TitleLink event={event} />
        </h4>
        <p className="max-w-[60ch] text-[0.95rem] leading-relaxed text-(--ev-muted)">{event.summary}</p>
        <Footer event={event} />
      </div>
    </li>
  );
}
