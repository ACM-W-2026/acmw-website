import { EVENTS } from "./data";
import type { EventKind, EventRecord } from "./types";

/*
 * Data access for the Events section. Swap these bodies for Sanity
 * queries later; callers only depend on the signatures.
 */

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function sortKey(event: EventRecord): number {
  return event.date ? event.date.year * 10000 + event.date.month * 100 + (event.date.day ?? 0) : 0;
}

/** Dated events, newest first. */
export function getDatedEvents(): EventRecord[] {
  return EVENTS.filter((e) => e.date !== null).sort((a, b) => sortKey(b) - sortKey(a));
}

export function getUpcomingEvents(): EventRecord[] {
  return getDatedEvents()
    .filter((e) => e.status === "upcoming")
    .reverse();
}

export function getPastEvents(): EventRecord[] {
  return getDatedEvents().filter((e) => e.status === "past");
}

export function getOngoingProgrammes(): EventRecord[] {
  return EVENTS.filter((e) => e.status === "ongoing");
}

export function getFlagshipEvent(): EventRecord | undefined {
  return getDatedEvents().find((e) => e.featured);
}

export function getEventBySlug(slug: string): EventRecord | undefined {
  return EVENTS.find((e) => e.slug === slug);
}

export function getAllSlugs(): string[] {
  return EVENTS.map((e) => e.slug);
}

export function getReports(): (NonNullable<EventRecord["report"]> & { event: EventRecord })[] {
  return getDatedEvents().flatMap((e) => (e.report ? [{ ...e.report, event: e }] : []));
}

/** Neighbours in the chronological archive, for prev/next navigation. */
export function getAdjacentEvents(slug: string): { newer?: EventRecord; older?: EventRecord } {
  const list = getDatedEvents();
  const i = list.findIndex((e) => e.slug === slug);
  if (i === -1) return {};
  return { newer: list[i - 1], older: list[i + 1] };
}

export function formatEventDate(event: EventRecord): string {
  if (!event.date) return event.schedule ?? "Recurring";
  const { day, month, year } = event.date;
  return `${day ? `${day} ` : ""}${MONTHS[month - 1]} ${year}`;
}

/** The handbook's `eventYear` field, derived rather than stored twice. */
export function eventYear(event: EventRecord): number | null {
  return event.date?.year ?? null;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "Monday, 12 January 2026" when the day is known; otherwise "February 2026". */
export function formatLongDate(event: EventRecord): string {
  if (!event.date) return event.schedule ?? "Recurring";
  const { year, month, day } = event.date;
  if (!day) return `${MONTHS[month - 1]} ${year}`;
  // UTC so the weekday never depends on the server's or visitor's time zone.
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${weekday}, ${day} ${MONTHS[month - 1]} ${year}`;
}

export const STATUS_LABEL = { upcoming: "Upcoming", ongoing: "Ongoing", past: "Past" } as const;

export function formatShortDate(event: EventRecord): { month: string; year: string } {
  if (!event.date) return { month: "Ongoing", year: "" };
  return { month: MONTHS[event.date.month - 1].slice(0, 3), year: String(event.date.year) };
}

export const KIND_LABEL: Record<EventKind, string> = {
  flagship: "Flagship",
  contest: "Contest",
  celebration: "Celebration",
  workshop: "Workshop",
};

const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

/** Short two-line label for the dot-matrix reveal: "12\nJAN", "FEB\n’26", or "ON\nGOING". */
export function matrixLabel(event: EventRecord): string {
  const d = event.date;
  if (!d) return "ON\nGOING";
  if (d.day) return `${String(d.day).padStart(2, "0")}\n${MON[d.month - 1]}`;
  return `${MON[d.month - 1]}\n’${String(d.year).slice(2)}`;
}

/** Every report href contains spaces in at least one case; encode once, here. */
export function assetHref(path: string): string {
  return encodeURI(path);
}
