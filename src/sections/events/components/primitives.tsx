import type { ReactNode } from "react";
import { assetHref } from "../lib";
import type { EventDocument, EventKind } from "../types";
import { Icon } from "./Icon";

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--ev-blue)";

export const KIND_DOT: Record<EventKind, string> = {
  flagship: "bg-(--ev-pink)",
  contest: "bg-(--ev-blue)",
  celebration: "bg-(--ev-rose)",
  workshop: "bg-(--ev-teal)",
};

export function ReportLink({ report, label }: { report: EventDocument; label?: string }) {
  return (
    <a
      href={assetHref(report.href)}
      target="_blank"
      rel="noopener"
      className={`group inline-flex min-h-11 items-center gap-2 rounded-sm text-[0.95rem] text-(--ev-muted) transition-colors hover:text-(--ev-text) ${focusRing}`}
    >
      <Icon name="download" className="text-(--ev-pink-soft) transition-transform group-hover:translate-y-0.5" />
      <span className="ev-underline">{label ?? "Event report"}</span>
      <span className="whitespace-nowrap text-(--ev-faint)">{report.meta.replace("PDF · ", "PDF, ")}</span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/** External link with the shared arrow icon. */
export function OutLink({ href, children, detail }: { href: string; children: ReactNode; detail?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group inline-flex min-h-11 items-center gap-2 rounded-sm transition-colors hover:text-(--ev-accent) ${focusRing}`}
    >
      <span className="ev-underline">{children}</span>
      {detail && <span className="text-(--ev-faint)">{detail}</span>}
      <Icon name="arrow-up-right" size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
