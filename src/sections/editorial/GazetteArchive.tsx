"use client";

import { useState } from "react";
import { ArrowUpRight, BookOpen } from "lucide-react";
import type { GazetteIssue } from "./types";
import { formatMonthYear } from "./format";
import { GazetteSphere } from "./GazetteSphere";
import { GazetteBook } from "./GazetteBook";
import { pad2 } from "./art";
import { displayFont, focusRing, monoFont } from "./styles";

// The Gazette: every issue on a 3D sphere. The issue facing you is described
// alongside; opening it shows the issue as a book you can page through.
export function GazetteArchive({ issues }: { issues: GazetteIssue[] }) {
  const [active, setActive] = useState(0);
  const [reading, setReading] = useState<number | null>(null);

  if (issues.length === 0) {
    return <p className="text-[#F5F8FA]/60">No Gazette issues have been published yet.</p>;
  }
  const issue = issues[active];

  return (
    <div className="relative grid items-center gap-12 overflow-hidden rounded-[32px] border border-white/10 bg-[radial-gradient(ellipse_at_20%_30%,rgba(201,108,142,0.16),transparent_55%),#0F1520] p-6 sm:p-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16 lg:p-14">
      <GazetteSphere issues={issues} active={active} onActiveChange={setActive} onOpen={setReading} />

      <div>
        {/* Re-keyed so the details rise in for each issue */}
        <div key={issue.pdfUrl} className="ed-in">
          <p className={`${monoFont} flex flex-wrap items-center gap-x-2 text-[11px] uppercase tracking-[0.16em]`}>
            <span className="text-[#C96C8E]">{active === 0 ? "Latest issue" : `Issue ${pad2(issues.length - active)}`}</span>
            <span aria-hidden="true" className="text-[#F5F8FA]/30">/</span>
            <span className="text-[#F5F8FA]/60">
              {issue.volume} · {formatMonthYear(issue.month, issue.year)}
            </span>
          </p>
          <h3 className={`${displayFont} mt-4 text-4xl font-semibold leading-[1.05] text-white sm:text-5xl`}>{issue.issueTitle}</h3>
          <p className="mt-4 text-lg leading-relaxed text-[#F5F8FA]/70">{issue.summary}</p>

          <p className={`${monoFont} mt-8 text-[11px] uppercase tracking-[0.16em] text-[#F5F8FA]/45`}>In this issue</p>
          <ol className="mt-3">
            {issue.highlights.map((item, i) => (
              <li
                key={item}
                className="grid grid-cols-[2.5rem_1fr] gap-2 border-t border-white/10 py-3 text-[15px] leading-snug text-[#F5F8FA]/85 last:border-b"
              >
                <span className={`${monoFont} pt-0.5 text-xs text-[#C96C8E]`}>{pad2(i + 1)}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {issue.pages && issue.pages.length > 0 && (
              <button
                type="button"
                onClick={() => setReading(active)}
                className={`group inline-flex min-h-12 items-center gap-3 rounded-full bg-[#C96C8E] pl-6 pr-2 text-sm font-semibold text-[#0D131C] transition-colors hover:bg-[#d98aa7] ${focusRing}`}
              >
                Open the issue
                <span className="grid size-8 place-items-center rounded-full bg-[#0D131C] text-[#C96C8E] transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                  <BookOpen className="size-4" aria-hidden="true" />
                </span>
              </button>
            )}
            <a
              href={issue.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 px-5 text-sm text-[#F5F8FA]/85 transition-colors hover:border-[#C96C8E] hover:text-white ${focusRing}`}
            >
              PDF
              <ArrowUpRight className="size-4" aria-hidden="true" />
              <span className="sr-only">: {issue.issueTitle}, opens in a new tab</span>
            </a>
          </div>
        </div>

        {/* Every edition, so any issue is one click away */}
        <div className="mt-10 border-t border-white/10 pt-5">
          <p className={`${monoFont} text-[11px] uppercase tracking-[0.16em] text-[#F5F8FA]/45`}>All editions</p>
          <div role="group" aria-label="Choose an edition" className="mt-3 flex flex-wrap gap-2">
            {issues.map((item, i) => (
              <button
                key={item.pdfUrl}
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className={`${monoFont} min-h-10 rounded-full border px-4 text-[11px] uppercase tracking-[0.12em] transition-colors ${focusRing} ${
                  i === active
                    ? "border-[#C96C8E] bg-[#C96C8E]/15 text-white"
                    : "border-white/10 text-[#F5F8FA]/55 hover:border-white/30 hover:text-white"
                }`}
              >
                {formatMonthYear(item.month, item.year)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {reading !== null && issues[reading] && <GazetteBook issue={issues[reading]} onClose={() => setReading(null)} />}
    </div>
  );
}
