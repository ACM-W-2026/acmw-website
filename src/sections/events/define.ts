import type { EventImage, EventKind, EventRecord, EventStatus, Registration } from "./types";

/*
 * defineEvents(): the one place events are written.
 *
 * Authors write friendly input (dates as "2026-01-12" strings, a Google Form
 * link); this turns it into full records, works out the status from the
 * date, and stops the build with a plain-English message if something is off.
 * See README.md in this folder for the copy-paste template.
 */

/** Build-time "today", once. Static pages refresh their status on each deploy. */
const TODAY = new Date().toISOString().slice(0, 10);

export interface EventInput {
  /** Optional ledger id; generated from the slug when omitted. */
  id?: string;
  /** URL segment: lowercase words joined by hyphens, e.g. "yugo-2027". */
  slug: string;
  title: string;
  /** Small line under the title, e.g. "2027 Edition". */
  edition: string;
  kind: EventKind;
  /** e.g. "24-hour hackathon", "Talk and workshop". */
  format: string;
  /** "YYYY-MM-DD", or "YYYY-MM" if only the month is known, or null for a recurring programme. */
  date: string | null;
  /** Last day for multi-day events, "YYYY-MM-DD". */
  endDate?: string;
  /** e.g. "10 AM – 4 PM". */
  time?: string;
  venue?: string;
  scale?: string;
  partner?: string;
  /** For recurring programmes, e.g. "Held periodically". */
  schedule?: string;
  /** One or two sentences, shown on cards. */
  summary: string;
  /** The full story, one string per paragraph. Defaults to the summary. */
  body?: string[];
  highlights?: string[];
  focus?: string[];
  /** Google Form for sign-ups. See README.md. */
  registration?: Registration;
  cover?: EventImage;
  gallery?: EventImage[];
  report?: EventRecord["report"];
  featured?: boolean;
  relatedRegion?: EventRecord["relatedRegion"];
  /** Only to override the automatic status (rarely needed). */
  status?: EventStatus;
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MONTH = /^\d{4}-\d{2}$/;
const GOOGLE_FORM = /^https:\/\/(forms\.gle\/|docs\.google\.com\/forms\/)/;

function fail(slug: string, message: string): never {
  throw new Error(`[events] "${slug}": ${message}\n→ See src/sections/events/README.md`);
}

function parseDate(slug: string, field: string, value: string) {
  if (!DAY.test(value) && !MONTH.test(value)) fail(slug, `${field} must look like "2026-01-12" (or "2026-01" if only the month is known), got "${value}".`);
  const [year, month, day] = value.split("-").map(Number);
  if (month < 1 || month > 12) fail(slug, `${field} has month ${month}; months run 01 to 12.`);
  if (day !== undefined) {
    const max = new Date(Date.UTC(year, month, 0)).getUTCDate();
    if (day < 1 || day > max) fail(slug, `${field} has day ${day}, but that month only has ${max} days.`);
  }
  return { year, month, ...(day !== undefined ? { day } : {}) };
}

/** "YYYY-MM-DD" for the last day an event covers. */
function lastDay(date: { year: number; month: number; day?: number }) {
  const day = date.day ?? new Date(Date.UTC(date.year, date.month, 0)).getUTCDate();
  return `${date.year}-${String(date.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
function firstDay(date: { year: number; month: number; day?: number }) {
  return `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day ?? 1).padStart(2, "0")}`;
}

function defineEvent(input: EventInput): EventRecord {
  const { slug } = input;
  if (!SLUG.test(slug)) fail(slug, `slug must be lowercase words joined by hyphens, like "yugo-2027".`);
  if (!input.title?.trim()) fail(slug, "title is empty.");
  if (!input.summary?.trim()) fail(slug, "summary is empty.");

  const date = input.date === null ? null : parseDate(slug, "date", input.date);
  const end = input.endDate ? parseDate(slug, "endDate", input.endDate) : date;
  if (date && end && lastDay(end) < firstDay(date)) fail(slug, "endDate is before date.");

  if (input.registration) {
    const { formUrl, closes } = input.registration;
    if (!GOOGLE_FORM.test(formUrl)) fail(slug, `registration.formUrl should be a Google Form link (https://forms.gle/… or https://docs.google.com/forms/…), got "${formUrl}".`);
    if (closes && !DAY.test(closes)) fail(slug, `registration.closes must look like "2026-01-10", got "${closes}".`);
  }

  // Status from the calendar, unless overridden.
  let status: EventStatus = input.status ?? "ongoing";
  if (!input.status && date && end) {
    status = lastDay(end) < TODAY ? "past" : "upcoming";
  }

  return {
    id: input.id ?? slug,
    slug,
    title: input.title,
    edition: input.edition,
    kind: input.kind,
    format: input.format,
    scale: input.scale,
    partner: input.partner,
    status,
    date,
    schedule: input.schedule,
    time: input.time,
    summary: input.summary,
    body: input.body?.length ? input.body : [input.summary],
    highlights: input.highlights ?? [],
    venue: input.venue,
    focus: input.focus,
    registration: input.registration,
    cover: input.cover,
    gallery: input.gallery ?? [],
    report: input.report,
    featured: input.featured,
    relatedRegion: input.relatedRegion,
  };
}

export function defineEvents(inputs: EventInput[]): EventRecord[] {
  const seen = new Set<string>();
  return inputs.map((input) => {
    if (seen.has(input.slug)) fail(input.slug, "this slug is used by two events; each needs its own.");
    seen.add(input.slug);
    return defineEvent(input);
  });
}

/* ---------------- registration helpers ---------------- */

/**
 * Open = the event is upcoming or an ongoing programme, has a form, and the
 * closing day (if any) hasn't passed. Past events never take sign-ups.
 */
export function registrationState(event: EventRecord): "open" | "closed" | "none" {
  const r = event.registration;
  if (!r || event.status === "past") return "none";
  if (r.closes && r.closes < TODAY) return "closed";
  return "open";
}

/**
 * Google Forms can be embedded only through the full docs.google.com link
 * (short forms.gle links redirect). Returns null when embedding isn't possible
 * or was turned off.
 */
export function formEmbedUrl(event: EventRecord): string | null {
  const r = event.registration;
  if (!r || r.embed === false) return null;
  if (!r.formUrl.startsWith("https://docs.google.com/forms/")) return null;
  const url = new URL(r.formUrl.replace(/\/(edit|formResponse)(\?.*)?$/, "/viewform"));
  url.searchParams.set("embedded", "true");
  return url.toString();
}

/** An all-day calendar entry (.ics) as a data: URL, for "Add to calendar". */
export function calendarHref(event: EventRecord): string | null {
  if (!event.date?.day) return null;
  const start = firstDay(event.date).replaceAll("-", "");
  const endD = new Date(Date.UTC(event.date.year, event.date.month - 1, event.date.day + 1));
  const end = endD.toISOString().slice(0, 10).replaceAll("-", "");
  const esc = (s: string) => s.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SSN ACM-W//Events//EN",
    "BEGIN:VEVENT",
    `UID:${event.slug}@ssn-acmw`,
    `DTSTAMP:${start}T000000Z`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${esc(`${event.title} · SSN ACM-W`)}`,
    ...(event.venue ? [`LOCATION:${esc(`${event.venue}, SSN College of Engineering`)}`] : []),
    `DESCRIPTION:${esc(`${event.summary}${event.time ? `\n${event.time}` : ""}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}
