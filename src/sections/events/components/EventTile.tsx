import { KIND_LABEL } from "../lib";
import type { EventRecord, EventStatus } from "../types";
import { PixelImage } from "./PixelImage";
import { KIND_DOT } from "./primitives";

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const STATUS_STYLE: Record<EventStatus, string> = {
  upcoming: "bg-(--ev-pink)/15 text-(--ev-pink-soft) ring-(--ev-pink)/40",
  ongoing: "bg-(--ev-teal)/15 text-(--ev-teal-soft) ring-(--ev-teal)/40",
  past: "bg-white/5 text-(--ev-muted) ring-white/10",
};

export function StatusChip({ status }: { status: EventStatus }) {
  const label = { upcoming: "Upcoming", ongoing: "Ongoing", past: "Past" }[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.8rem] font-medium ring-1 ring-inset ${STATUS_STYLE[status]}`}>
      {status === "upcoming" && <span aria-hidden className="size-1.5 rounded-full bg-(--ev-pink)" />}
      {label}
    </span>
  );
}

/**
 * Square visual for an event: the cleared photo when there is one, otherwise
 * a plain typographic tile (month, year, type). No generated "art".
 */
export function EventTile({
  event,
  size = "sm",
  priority = false,
}: {
  event: EventRecord;
  size?: "sm" | "lg";
  priority?: boolean;
}) {
  const c = event.cover;
  const radius = size === "lg" ? "rounded-2xl" : "rounded-xl";

  if (c) {
    return (
      <PixelImage
        src={c.src}
        alt={size === "lg" ? c.alt : ""}
        width={c.width}
        height={c.height}
        priority={priority}
        sizes={size === "lg" ? "(min-width: 768px) 20rem, 100vw" : "7rem"}
        focus={c.focus}
        className={`relative aspect-square bg-(--ev-raised) ${radius}`}
      />
    );
  }

  const month = event.date ? MONTH_SHORT[event.date.month - 1] : "Ongoing";
  const big = size === "lg";
  return (
    <div
      aria-hidden={!big}
      className={`relative flex aspect-square flex-col justify-between overflow-hidden bg-(--ev-surface) ring-1 ring-(--ev-rule) ring-inset ${radius} ${big ? "p-6" : "p-2.5"}`}
    >
      <span className={`flex items-center gap-1.5 text-(--ev-muted) ${big ? "text-[0.95rem]" : "text-[0.75rem]"}`}>
        <span aria-hidden className={`size-1.5 rounded-full ${KIND_DOT[event.kind]}`} />
        {KIND_LABEL[event.kind]}
      </span>
      <span className="ev-display leading-[0.9]">
        <span className={`block ${big ? "text-7xl" : month === "Ongoing" ? "text-[1.35rem]" : "text-[2rem]"}`}>{month}</span>
        {event.date && <span className={`block text-(--ev-pink-soft) ${big ? "mt-1 text-3xl" : "text-[0.95rem]"}`}>{event.date.year}</span>}
      </span>
    </div>
  );
}
