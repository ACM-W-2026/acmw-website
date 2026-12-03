import Link from "next/link";
import { formatEventDate, formatLongDate, getAdjacentEvents, KIND_LABEL } from "../lib";
import type { EventRecord } from "../types";
import { CopyLinkButton } from "./CopyLinkButton";
import { EventGallery } from "./EventGallery";
import { EventsShell } from "./EventsShell";
import { EventTile, StatusChip } from "./EventTile";
import { Icon } from "./Icon";
import { focusRing, KIND_DOT, ReportLink } from "./primitives";
import { SectionBar } from "./SectionBar";

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function EventDetail({ event }: { event: EventRecord }) {
  const { newer, older } = getAdjacentEvents(event.slug);

  return (
    <EventsShell>
      <SectionBar crumbs={[{ label: "Events", href: "/events" }, { label: event.title }]} />

      <main id="main-content" className="ev-wrap pt-10 pb-24 sm:pt-14">
        <article className="grid gap-10 md:grid-cols-[minmax(0,20rem)_1fr] md:gap-14">
          {/* ---------- Left: cover + who + share ---------- */}
          <aside className="space-y-5 md:sticky md:top-24 md:self-start">
            <div className="ev-in mx-auto max-w-xs md:max-w-none">
              <EventTile event={event} size="lg" priority />
              {event.cover?.caption && <p className="mt-2 text-[0.85rem] text-(--ev-faint)">{event.cover.caption}</p>}
            </div>
            <div className="hidden md:block">
              <Organiser event={event} />
            </div>
          </aside>

          {/* ---------- Right: facts, action, story ---------- */}
          <div className="min-w-0">
            <div className="ev-in flex flex-wrap items-center gap-3">
              <StatusChip status={event.status} />
              <span className="ev-mono inline-flex items-center gap-2 text-[0.75rem] tracking-[0.12em] text-(--ev-muted) uppercase">
                <span aria-hidden className={`size-1.5 rounded-full ${KIND_DOT[event.kind]}`} />
                {KIND_LABEL[event.kind]} · {event.edition}
              </span>
            </div>
            <h1 className="ev-display ev-in mt-4 text-[clamp(3rem,7vw,5.5rem)] leading-[0.95]" style={{ ["--ev-delay" as string]: "0.05s" }}>
              {event.title}
            </h1>

            {/* Facts, as icon rows */}
            <ul className="mt-8 space-y-4">
              <li className="flex items-center gap-4">
                <CalendarBlock event={event} />
                <div>
                  <p className="font-medium">{formatLongDate(event)}</p>
                  {event.time && <p className="text-[0.95rem] text-(--ev-muted)">{event.time}</p>}
                </div>
              </li>
              {event.venue && (
                <FactRow icon="pin" primary={event.venue} secondary="SSN College of Engineering" />
              )}
              <FactRow icon="people" primary={event.format} secondary={event.scale ?? (event.partner ? `With ${event.partner}` : undefined)} />
            </ul>

            <ActionCard event={event} />
            <div className="mt-6 md:hidden">
              <Organiser event={event} />
            </div>

            <section aria-labelledby="ev-about" className="mt-12">
              <h2 id="ev-about" className="ev-mono flex items-center gap-3 text-[0.75rem] tracking-[0.14em] text-(--ev-muted) uppercase">About<span aria-hidden className="h-px flex-1 bg-(--ev-rule)" /></h2>
              <div className="mt-4 max-w-[64ch] space-y-4 text-[1.05rem] leading-relaxed">
                {event.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>

            <section aria-labelledby="ev-highlights" className="mt-10">
              <h2 id="ev-highlights" className="ev-mono flex items-center gap-3 text-[0.75rem] tracking-[0.14em] text-(--ev-muted) uppercase">Highlights<span aria-hidden className="h-px flex-1 bg-(--ev-rule)" /></h2>
              <ul className="mt-2">
                {event.highlights.map((h) => (
                  <li key={h} className="flex gap-3 border-b border-(--ev-rule) py-3">
                    <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-(--ev-pink)" />
                    {h}
                  </li>
                ))}
              </ul>
              {event.relatedRegion && (
                <p className="mt-4 text-[0.95rem] text-(--ev-faint)">
                  Part of <span className="text-(--ev-teal-soft)">{event.relatedRegion.label}</span>. {event.relatedRegion.note}
                </p>
              )}
            </section>

            <section aria-labelledby="ev-photos" className="mt-10">
              <h2 id="ev-photos" className="mb-4 ev-mono flex items-center gap-3 text-[0.75rem] tracking-[0.14em] text-(--ev-muted) uppercase">Photos<span aria-hidden className="h-px flex-1 bg-(--ev-rule)" /></h2>
              <EventGallery images={event.gallery} eventTitle={event.title} />
            </section>
          </div>
        </article>

        {/* ---------- Along the thread ---------- */}
        <nav aria-label="More events" className="mt-20 grid gap-px overflow-hidden rounded-2xl bg-(--ev-rule) sm:grid-cols-2">
          <Adjacent event={older} label="Earlier" />
          <Adjacent event={newer} label="Later" alignRight />
        </nav>
      </main>
    </EventsShell>
  );
}

function Organiser({ event }: { event: EventRecord }) {
  return (
    <div className="space-y-4 text-[0.95rem]">
      <div className="border-t border-(--ev-rule) pt-4">
        <p className="ev-mono text-[0.72rem] tracking-[0.12em] text-(--ev-faint) uppercase">Organised by</p>
        <p className="mt-1">SSN ACM-W{event.partner ? ` with ${event.partner}` : ""}</p>
      </div>
      <div className="border-t border-(--ev-rule) pt-2">
        <CopyLinkButton path={`/events/${event.slug}`} />
      </div>
    </div>
  );
}

function CalendarBlock({ event }: { event: EventRecord }) {
  return (
    <span aria-hidden className="flex size-12 shrink-0 flex-col overflow-hidden rounded-lg text-center ring-1 ring-(--ev-rule-strong) ring-inset">
      <span className="bg-(--ev-pink-strong) text-[0.7rem] leading-5 font-medium text-white uppercase">
        {event.date ? MONTH_SHORT[event.date.month - 1] : "—"}
      </span>
      <span className="ev-display flex flex-1 items-center justify-center text-xl leading-none">
        {event.date?.day ?? (event.date ? `’${String(event.date.year).slice(2)}` : "—")}
      </span>
    </span>
  );
}

function FactRow({ icon, primary, secondary }: { icon: "pin" | "people"; primary: string; secondary?: string }) {
  return (
    <li className="flex items-center gap-4">
      <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-lg text-(--ev-muted) ring-1 ring-(--ev-rule-strong) ring-inset">
        <Icon name={icon} size={20} />
      </span>
      <div>
        <p className="font-medium">{primary}</p>
        {secondary && <p className="text-[0.95rem] text-(--ev-muted)">{secondary}</p>}
      </div>
    </li>
  );
}

/** One card, one clear action, depending on where the event is in its life. */
function ActionCard({ event }: { event: EventRecord }) {
  const box = "mt-8 overflow-hidden rounded-3xl bg-(--ev-surface)/70 ring-1 ring-(--ev-rule) ring-inset";
  const head = "ev-mono border-b border-(--ev-rule) px-6 py-3 text-[0.72rem] tracking-[0.12em] text-(--ev-muted) uppercase";

  if (event.status === "upcoming") {
    return (
      <div className={box}>
        <p className={head}>Registration</p>
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.95rem]">
            {event.registrationUrl ? "Registration is through a Google Form." : "Registration opens soon. Watch our Instagram and LinkedIn."}
          </p>
          {event.registrationUrl && (
            <a
              href={event.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-(--ev-pink-strong) px-7 font-medium text-white transition-colors hover:bg-(--ev-accent-strong) ${focusRing}`}
            >
              Register
              <Icon name="arrow-up-right" size={16} />
              <span className="sr-only">(opens Google Form in a new tab)</span>
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={box}>
      <p className={head}>{event.status === "ongoing" ? "Runs periodically" : "This event has ended"}</p>
      <div className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[0.95rem] text-(--ev-muted)">
          {event.report ? "The official report has the full write-up." : event.status === "ongoing" ? event.schedule ?? "Held periodically." : "No public report for this one yet."}
        </p>
        {event.report && <ReportLink report={event.report} label="Read the report" />}
      </div>
    </div>
  );
}

function Adjacent({ event, label, alignRight }: { event?: EventRecord; label: string; alignRight?: boolean }) {
  const base = `group flex flex-col gap-1 bg-(--ev-bg) p-6 transition-colors hover:bg-(--ev-surface) ${alignRight ? "sm:items-end sm:text-right" : ""} ${focusRing}`;
  if (!event) {
    return (
      <Link href="/events" className={base}>
        <span className="text-[0.9rem] text-(--ev-faint)">{label}</span>
        <span className="ev-display text-2xl group-hover:text-(--ev-accent)">All events</span>
      </Link>
    );
  }
  return (
    <Link href={`/events/${event.slug}`} className={base}>
      <span className={`flex items-center gap-2 text-[0.9rem] text-(--ev-faint) ${alignRight ? "sm:flex-row-reverse" : ""}`}>
        <Icon name={alignRight ? "arrow-right" : "arrow-left"} size={16} />
        {label}
      </span>
      <span className="ev-display text-2xl transition-colors group-hover:text-(--ev-accent)">{event.title}</span>
      <span className="text-[0.9rem] text-(--ev-muted)">{formatEventDate(event)}</span>
    </Link>
  );
}
