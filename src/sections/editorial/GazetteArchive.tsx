"use client";

import { useState, type ReactNode } from "react";
import { ArrowUpRight, BookOpen } from "lucide-react";
import type { GazetteIssue } from "./types";
import { formatMonthYear } from "./format";
import { GazetteSphere } from "./GazetteSphere";
import { GazetteBook } from "./GazetteBook";
import { pad2 } from "./art";
import { displayFont, focusRing, monoFont } from "./styles";

/*
 * The Gazette on one screen: the sphere of issues in the middle of the stage,
 * the selected issue described beside it, and a sidebar with every edition
 * above the stories passed in as `aside`. Opening an issue shows it as a book.
 */
export function GazetteArchive({ issues, aside }: { issues: GazetteIssue[]; aside?: ReactNode }) {
  const [active, setActive] = useState(0);
  const [reading, setReading] = useState<number | null>(null);

  if (issues.length === 0) {
    return <p className="text-[#F5F8FA]/60">No Gazette issues have been published yet.</p>;
  }
  const issue = issues[active];
  const years = [...new Set(issues.map((item) => item.year))];

  return (
    <div className="grid min-h-0 flex-1 gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.95fr)_minmax(250px,290px)] 2xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.95fr)_minmax(300px,350px)]">
      {/* The sphere, as large as the space allows */}
      <div className="flex min-h-0 items-center justify-center lg:[container-type:size]">
        <GazetteSphere
          issues={issues}
          active={active}
          onActiveChange={setActive}
          onOpen={setReading}
          className="w-full max-w-[520px] lg:w-[min(100cqw,calc(100cqh-3.5rem))] lg:max-w-[640px]"
        />
      </div>

      {/* The issue facing you. Re-keyed so the details rise in for each issue. */}
      <div className="flex min-h-0 flex-col justify-center">
        <div key={issue.pdfUrl} className="ed-in">
          <p className={`${monoFont} flex flex-wrap items-center gap-x-2 text-[11px] uppercase tracking-[0.16em]`}>
            <span className="text-[#ED247A]">{active === 0 ? "Latest issue" : `Issue ${pad2(issues.length - active)}`}</span>
            <span aria-hidden="true" className="text-[#F5F8FA]/30">/</span>
            <span className="text-[#F5F8FA]/60">
              {issue.volume} · {formatMonthYear(issue.month, issue.year)}
            </span>
          </p>
          <h2 className={`${displayFont} mt-3 text-4xl font-semibold leading-[1.05] text-white xl:text-5xl [@media(max-height:820px)]:text-3xl`}>{issue.issueTitle}</h2>
          <p className="mt-3 text-base leading-relaxed text-[#F5F8FA]/70 [@media(max-height:820px)]:mt-1 [@media(max-height:820px)]:text-sm">{issue.summary}</p>

          <p className={`${monoFont} mt-6 text-[10px] uppercase tracking-[0.18em] text-[#F5F8FA]/45 [@media(max-height:820px)]:mt-3`}>In this issue</p>
          <ol className="mt-2">
            {issue.highlights.map((item, i) => (
              <li
                key={item}
                className="grid grid-cols-[2.25rem_1fr] gap-2 border-t border-white/10 py-2.5 text-sm leading-snug [@media(max-height:820px)]:py-1.5 text-[#F5F8FA]/85 last:border-b"
              >
                <span className={`${monoFont} pt-0.5 text-xs text-[#ED247A]`}>{pad2(i + 1)}</span>
                <span className="[@media(max-height:820px)]:truncate" title={item}>{item}</span>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-wrap items-center gap-3 [@media(max-height:820px)]:mt-4">
            {issue.pages && issue.pages.length > 0 && (
              <button
                type="button"
                onClick={() => setReading(active)}
                className={`group inline-flex min-h-12 items-center gap-3 rounded-full bg-[linear-gradient(90deg,#ED247A,#C96C8E)] pl-6 pr-2 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(237,36,122,0.8)] transition-[filter,transform] hover:-translate-y-0.5 hover:brightness-110 ${focusRing}`}
              >
                Open the issue
                <span className="grid size-8 place-items-center rounded-full bg-[#0D131C] text-[#F3A0C4] transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                  <BookOpen className="size-4" aria-hidden="true" />
                </span>
              </button>
            )}
            <a
              href={issue.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 px-5 text-sm text-[#F5F8FA]/85 transition-colors hover:border-[#ED247A] hover:text-white ${focusRing}`}
            >
              PDF
              <ArrowUpRight className="size-4" aria-hidden="true" />
              <span className="sr-only">: {issue.issueTitle}, opens in a new tab</span>
            </a>
          </div>
        </div>
      </div>

      {/* Sidebar: every edition, so any issue is one click away, then the stories */}
      <div className="flex min-h-0 flex-col gap-5 lg:border-l lg:border-white/10 lg:pl-8 [@media(max-height:820px)]:gap-3 [@media(max-height:760px)]:gap-2">
        <div className="shrink-0">
          <p className={`${monoFont} border-b border-white/10 pb-2 text-[11px] uppercase tracking-[0.22em] text-white/85`}>All editions</p>
          {/* An archive index: each year with its months */}
          <div role="group" aria-label="Choose an edition" className="mt-3 grid gap-2 [@media(max-height:820px)]:mt-2 [@media(max-height:820px)]:gap-1.5">
            {years.map((year) => (
              <div key={year} className="flex items-center gap-3">
                <span className={`${displayFont} w-12 shrink-0 text-lg leading-none text-white/60`}>{year}</span>
                <div className="flex flex-wrap gap-1.5">
                  {issues.map((item, i) =>
                    item.year !== year ? null : (
                      <button
                        key={item.pdfUrl}
                        type="button"
                        aria-pressed={i === active}
                        aria-label={formatMonthYear(item.month, item.year)}
                        onClick={() => setActive(i)}
                        className={`${monoFont} min-h-8 min-w-12 rounded-full border px-2.5 text-[11px] uppercase tracking-[0.1em] transition-colors ${focusRing} ${
                          i === active
                            ? "border-[#ED247A] bg-[#ED247A]/15 text-white shadow-[0_0_20px_-4px_rgba(237,36,122,0.6)]"
                            : "border-white/10 text-[#F5F8FA]/60 hover:border-white/30 hover:text-white"
                        }`}
                      >
                        {formatMonthYear(item.month, item.year).slice(0, 3)}
                      </button>
                    ),
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>        {aside && <div className="flex min-h-0 flex-1 flex-col">{aside}</div>}
      </div>
      {reading !== null && issues[reading] && <GazetteBook issue={issues[reading]} onClose={() => setReading(null)} />}
    </div>
  );
}
