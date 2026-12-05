"use client";

import Link from "next/link";
import { Icon } from "./Icon";
import { focusRing } from "./primitives";

interface Crumb {
  label: string;
  href?: string;
}

/**
 * Section-local return affordance (no global navbar, per handbook).
 * Inside the mosaic shell it renders "Minimize". Otherwise it links back:
 * the /events page goes "Back to Living Mosaic", event pages pass `back` to go
 * "Back to Events" instead.
 * Swap for the shared common/ control once Aakash ships it.
 */
export function SectionBar({
  crumbs,
  onMinimize,
  back = { href: "/home", label: "Back to Living Mosaic" },
}: {
  crumbs: Crumb[];
  onMinimize?: () => void;
  back?: { href: string; label: string };
}) {
  const control = `group inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-1 text-[0.95rem] text-(--ev-muted) transition-colors hover:text-(--ev-text) ${focusRing}`;

  return (
    <div className="sticky top-0 z-30 bg-(--ev-bg)/80 backdrop-blur-md">
      <nav aria-label="Section" className="ev-wrap flex h-16 items-center justify-between gap-6">
        {onMinimize ? (
          <button type="button" onClick={onMinimize} className={control}>
            <Icon name="arrow-left" className="transition-transform group-hover:-translate-x-0.5" />
            Minimize
          </button>
        ) : (
          <Link href={back.href} className={control}>
            <Icon name="arrow-left" className="transition-transform group-hover:-translate-x-0.5" />
            {back.label}
          </Link>
        )}

        <ol className="flex min-w-0 items-center gap-2 text-[0.95rem] text-(--ev-faint)">
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            return (
              <li key={c.label} className={`min-w-0 items-center gap-2 ${last && i > 0 ? "hidden sm:flex" : "flex"}`}>
                {i > 0 && <span aria-hidden>/</span>}
                {c.href && !last ? (
                  <Link href={c.href} className={`rounded-sm transition-colors hover:text-(--ev-text) ${focusRing}`}>
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current={last ? "page" : undefined} className="truncate text-(--ev-text)">
                    {c.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
