import Link from "next/link";
import { formatEventDate, formatLongDate, getAdjacentEvents, KIND_LABEL, matrixLabel } from "../lib";
import type { EventRecord } from "../types";
import { CopyLinkButton } from "./CopyLinkButton";
import { EventGallery } from "./EventGallery";
import { EventsShell } from "./EventsShell";
import { calendarHref, formEmbedUrl, registrationState } from "../define";
import { DotMatrix } from "./DotMatrix";
import { StatusChip } from "./StatusChip";
import { ThreadArt } from "./ThreadArt";
import { Icon } from "./Icon";
import { focusRing, KIND_DOT, ReportLink } from "./primitives";
import { SectionBar } from "./SectionBar";

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function EventDetail({ event }: { event: EventRecord }) {
  const { newer, older } = getAdjacentEvents(event.slug);

  return (
    <EventsShell>
      <SectionBar back={{ href: "/events", label: "Back to Events" }} crumbs={[{ label: "Events", href: "/events" }, { label: event.title }]} />

      <main id="main-content" className="ev-wrap pt-10 pb-24 sm:pt-14">
        <article className="grid gap-10 md:grid-cols-[minmax(0,20rem)_1fr] md:gap-14">
          {/* ---------- Left: cover + who + share ---------- */}
          <aside className="space-y-5">
            <div data-dm-host className="ev-in relative mx-auto aspect-square max-w-xs overflow-hidden rounded-3xl ring-1 ring-(--ev-rule) md:max-w-none">
              <ThreadArt seed={event.slug} kind={event.kind} className="absolute inset-0" />
              <DotMatrix label={matrixLabel(event)} />
            </div>
            <div className="hidden md:block">
              <Organiser event={event} />
            </div>
            <div className="hidden md:block">
              <PhotosCard event={event} id="ev-photos" />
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

{(event.highlights.length > 0 || event.relatedRegion) && (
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
            )}

            <div className="mt-10 md:hidden">
              <PhotosCard event={event} id="ev-photos-sm" />
            </div>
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

/** Photos as a card under the share link (on phones, at the end of the page). */
function PhotosCard({ event, id }: { event: EventRecord; id: string }) {
  const n = event.gallery.length;
  return (
    <section aria-labelledby={id} className="overflow-hidden rounded-3xl bg-(--ev-surface)/70 ring-1 ring-(--ev-rule) ring-inset">
      <h2 id={id} className="ev-mono flex items-center justify-between gap-4 border-b border-(--ev-rule) px-5 py-3 text-[0.72rem] tracking-[0.12em] text-(--ev-muted) uppercase">
        Photos
        {n > 0 && <span className="text-(--ev-faint) tabular-nums">{String(n).padStart(2, "0")}</span>}
      </h2>
      <div className="p-3">
        <EventGallery images={event.gallery} eventTitle={event.title} />
      </div>
    </section>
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
  const head = "ev-mono flex items-center justify-between gap-4 border-b border-(--ev-rule) px-6 py-3 text-[0.72rem] tracking-[0.12em] text-(--ev-muted) uppercase";

  // Upcoming events always get this card; ongoing programmes get it once
  // they have a form (e.g. sign-ups for the next session).
  if (event.status === "upcoming" || (event.status === "ongoing" && event.registration)) {
    const ongoing = event.status === "ongoing";
    const state = registrationState(event);
    const embed = state === "open" ? formEmbedUrl(event) : null;
    const ics = calendarHref(event);
    const closes = event.registration?.closes;
    return (
      <div id="register" className={`scroll-mt-24 ${box}`}>
        <p className={head}>
          Registration
          {state === "open" && closes && <span className="text-(--ev-pink-soft)">Closes {formatIsoDay(closes)}</span>}
        </p>
        <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.95rem] text-(--ev-muted)">
            {ongoing && `${event.schedule ?? "Held periodically"}. `}
            {state === "open"
              ? ongoing
                ? "Sign up for the next session through the Google Form."
                : "Sign up through the Google Form. It only takes a minute."
              : state === "closed"
                ? ongoing
                  ? "Sign-ups for the next session have closed."
                  : "Registrations have closed. See you there!"
                : "Registration opens soon. Watch our Instagram and LinkedIn."}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {ics && (
              <a href={ics} download={`${event.slug}.ics`} className={`ev-underline rounded-sm text-[0.95rem] text-(--ev-muted) hover:text-(--ev-accent) ${focusRing}`}>
                Add to calendar
              </a>
            )}
            {state === "open" && event.registration && (
              <a
                href={event.registration.formUrl}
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
        {embed && (
          <details className="group border-t border-(--ev-rule)">
            <summary className={`ev-mono flex min-h-12 cursor-pointer list-none items-center justify-between px-6 text-[0.72rem] tracking-[0.12em] text-(--ev-muted) uppercase hover:text-(--ev-accent) ${focusRing}`}>
              Or fill the form right here
              <Icon name="arrow-right" size={16} className="rotate-90 transition-transform group-open:-rotate-90" />
            </summary>
            <iframe
              src={embed}
              title={`${event.title} registration form`}
              loading="lazy"
              className="block h-[42rem] w-full bg-white"
            />
          </details>
        )}
      </div>
    );
  }

  return (
    <div className={box}>
      <p className={head}>{event.status === "ongoing" ? "Runs periodically" : "This event has ended"}</p>
      <div className="flex flex-col gap-2 p-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[0.95rem] text-(--ev-muted)">
          {event.report ? "The official report has the full write-up." : event.status === "ongoing" ? event.schedule ?? "Held periodically." : "No public report for this one yet."}
        </p>
        {event.report && <ReportLink report={event.report} label="Read the report" />}
      </div>
    </div>
  );
}

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2027-02-10" → "10 February" */
function formatIsoDay(iso: string) {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTH_NAMES[m - 1]}`;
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
