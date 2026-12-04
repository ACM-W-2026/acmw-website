import type { EventStatus } from "../types";

const STYLE: Record<EventStatus, string> = {
  upcoming: "bg-(--ev-pink)/15 text-(--ev-pink-soft) ring-(--ev-pink)/40",
  ongoing: "bg-(--ev-teal)/15 text-(--ev-teal-soft) ring-(--ev-teal)/40",
  past: "bg-white/5 text-(--ev-muted) ring-white/10",
};
const LABEL: Record<EventStatus, string> = { upcoming: "Upcoming", ongoing: "Ongoing", past: "Past" };

export function StatusChip({ status }: { status: EventStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.8rem] font-medium ring-1 ring-inset ${STYLE[status]}`}>
      {status === "upcoming" && <span aria-hidden className="size-1.5 rounded-full bg-(--ev-pink)" />}
      {LABEL[status]}
    </span>
  );
}
