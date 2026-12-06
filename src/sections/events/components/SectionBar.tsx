"use client";

import { mosaicSectionStyle } from "@/data/mosaicPalette";
import { SectionWordmark } from "@/components/layout/SectionWordmark";
import { MosaicBackLink } from "@/components/layout/MosaicBackLink";
import Link from "next/link";
import { Icon } from "./Icon";
import { focusRing } from "./primitives";

interface Crumb {
  label: string;
  href?: string;
}

export function SectionBar({
  crumbs,
  onMinimize,
}: {
  crumbs: Crumb[];
  onMinimize?: () => void;
}) {
  const control = `group inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-1 text-[0.95rem] text-(--ev-muted) transition-colors hover:text-(--ev-text) ${focusRing}`;

  return (
    <div className="sticky top-0 z-30 bg-(--ev-bg)/80 backdrop-blur-md">
      <nav aria-label="Section" className="mosaic-return-row" style={mosaicSectionStyle("events")}>
        {onMinimize ? (
          <button type="button" onClick={onMinimize} className={control}>
            <Icon name="arrow-left" className="transition-transform group-hover:-translate-x-0.5" />
            Minimize
          </button>
        ) : (
          <MosaicBackLink />
        )}

        <SectionWordmark pageName="Events &amp; Experiences" />

        {crumbs.length > 1 && <ol className="mosaic-return-context flex min-w-0 items-center gap-2 text-[0.95rem] text-(--ev-faint)">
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
        </ol>}
      </nav>
    </div>
  );
}
