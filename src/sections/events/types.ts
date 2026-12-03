/**
 * Events & Experiences — data contract.
 *
 * Mirrors the starter Sanity schema in the design handbook (p. 14):
 * title, slug, date, status, poster, summary, body, venue,
 * registrationUrl, gallery, eventYear. When Sanity is wired up, the CMS
 * adapter only has to return objects of this shape; no component changes.
 */

export type EventKind = "flagship" | "contest" | "celebration" | "workshop";

export type EventStatus = "upcoming" | "ongoing" | "past";

export interface EventImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  /** CSS object-position used when the photo is cropped, e.g. "50% 20%". */
  focus?: string;
}

export interface EventDocument {
  title: string;
  href: string;
  /** e.g. "PDF · 231 KB" */
  meta: string;
}

export interface EventRecord {
  /** Stable ledger id, e.g. "EVNT-01". */
  id: string;
  /** URL segment: /events/{slug}. */
  slug: string;
  title: string;
  edition: string;
  kind: EventKind;
  /** What happens, e.g. "24-hour hackathon". */
  format: string;
  /** Who it is for, e.g. "National". Omit when the source doesn't say. */
  scale?: string;
  /** Co-organising body, e.g. "IEEE WIE SSN". */
  partner?: string;
  status: EventStatus;
  /**
   * Maps to the handbook's Sanity `date` field (p. 14). `day` is optional
   * because some sources only give a month. `null` = recurring programme.
   */
  date: { year: number; month: number; day?: number } | null;
  /** Shown instead of a date for recurring programmes. */
  schedule?: string;
  /** Free-text time from the source, e.g. "1:30 – 3:30 PM". */
  time?: string;
  summary: string;
  body: string[];
  highlights: string[];
  venue?: string;
  /** Theme tracks, e.g. ["Healthcare", "AI for Accessibility"]. */
  focus?: string[];
  /** Google Forms link; only rendered while the event is upcoming. */
  registrationUrl?: string;
  poster?: EventImage;
  /** Lead photograph; when absent, the generated poster is used instead. */
  cover?: EventImage;
  gallery: EventImage[];
  report?: EventDocument;
  featured?: boolean;
  /** Optional pointer to another mosaic region that owns related content. */
  relatedRegion?: { label: string; note: string };
}

export interface SectionShellProps {
  /** Provided by the global mosaic shell when the section is expanded in place. */
  onMinimize?: () => void;
  isExpanded?: boolean;
}
