/**
 * Public surface of the Events & Experiences section (owner: Aarthi).
 * The global shell and routes import from here only.
 */
export { EventsSection } from "./components/EventsSection";
export { EventDetail } from "./components/EventDetail";
export { EventDetailFallback } from "./components/EventDetailFallback";
export { EventsShell } from "./components/EventsShell";
export { SectionBar } from "./components/SectionBar";
export { getAllSlugs, getEventBySlug } from "./lib";
export type { EventRecord, EventImage, EventDocument, SectionShellProps } from "./types";
