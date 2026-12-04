import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import type { GazetteIssue } from "./types";
import { formatMonthYear } from "./format";
import { GazetteCover } from "./Covers";
import { TiltCover } from "./TiltCover";
import { pad2 } from "./art";
import { displayFont, focusRing, monoFont } from "./styles";

// The Gazette, shown as printed issues: the newest one large (tilts toward the
// pointer), older ones standing on a shelf that lift when hovered.
export function GazetteArchive({ issues }: { issues: GazetteIssue[] }) {
  if (issues.length === 0) {
    return <p className="text-[#F5F8FA]/60">No Gazette issues have been published yet.</p>;
  }
  const [latest, ...backIssues] = issues;

  return (
    <div>
      <FeaturedIssue issue={latest} />
      {backIssues.length > 0 && <BackIssues issues={backIssues} />}
    </div>
  );
}

function FeaturedIssue({ issue }: { issue: GazetteIssue }) {
  return (
    <article className="relative grid gap-12 overflow-hidden rounded-[32px] border border-white/10 bg-[#101722] p-6 sm:p-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16 lg:p-14">
      {/* Atmosphere: rose glow and a faint printed-dot field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 size-[640px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(201,108,142,0.22), transparent 65%)" }}
      />
      <div
        aria-hidden="true"
        className="ed-halftone pointer-events-none absolute inset-y-0 right-0 w-2/3 text-white/[0.05]"
        style={{ maskImage: "linear-gradient(270deg, black, transparent)" }}
      />

      <div
        className="ed-unmask-scroll relative mx-auto w-full max-w-[340px] py-2"
        style={{ "--ed-out": "-60px" } as CSSProperties}
      >
        <TiltCover>
          <GazetteCover issue={issue} className="ed-paper-stack aspect-[3/4] rounded-[3px]" />
        </TiltCover>
      </div>

      <div className="relative">
        <p className={`${monoFont} flex flex-wrap items-center gap-x-2 text-[11px] uppercase tracking-[0.16em]`}>
          <span aria-hidden="true" className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#C96C8E] opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-[#C96C8E]" />
          </span>
          <span className="text-[#C96C8E]">Latest issue</span>
          <span aria-hidden="true" className="text-[#F5F8FA]/30">/</span>
          <span className="text-[#F5F8FA]/60">
            {issue.volume} · {formatMonthYear(issue.month, issue.year)}
          </span>
        </p>
        <h3 className={`${displayFont} mt-4 text-4xl font-semibold leading-[1.05] text-white sm:text-5xl`}>
          {issue.issueTitle}
        </h3>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#F5F8FA]/70">{issue.summary}</p>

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

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a
            href={issue.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`group inline-flex min-h-12 items-center gap-3 rounded-full bg-[#C96C8E] pl-6 pr-2 text-sm font-semibold text-[#0D131C] transition-colors hover:bg-[#d98aa7] ${focusRing}`}
          >
            Read the issue
            <span className="grid size-8 place-items-center rounded-full bg-[#0D131C] text-[#C96C8E] transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
            <span className="sr-only">: {issue.issueTitle}, PDF, opens in a new tab</span>
          </a>
          <ul className="flex flex-wrap gap-1.5" aria-label="Topics">
            {issue.tags.map((tag) => (
              <li key={tag} className={`${monoFont} rounded-full border border-white/10 px-3 py-1 text-[11px] text-[#F5F8FA]/65`}>
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

function BackIssues({ issues }: { issues: GazetteIssue[] }) {
  return (
    <section aria-labelledby="back-issues" className="mt-20">
      <h3
        id="back-issues"
        className={`${displayFont} mb-10 flex items-baseline gap-4 text-3xl font-semibold text-white`}
      >
        Back issues
        <span aria-hidden="true" className="h-px flex-1 translate-y-[-0.3em] bg-white/10" />
        <span className={`${monoFont} text-xs font-normal text-[#F5F8FA]/45`}>{pad2(issues.length)}</span>
      </h3>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-14 sm:gap-x-10 lg:grid-cols-4">
        {issues.map((issue, i) => (
          <li
            key={`${issue.year}-${issue.month}`}
            className="ed-unmask-scroll"
            style={{ "--ed-i": i, "--ed-out": "-60px" } as CSSProperties}
          >
            <a
              href={issue.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`group block rounded-md ${focusRing}`}
            >
              <div className="px-2 transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:-translate-y-3 group-hover:-rotate-2">
                <GazetteCover issue={issue} className="ed-paper-stack aspect-[3/4] rounded-[3px]" />
              </div>
              {/* Shadow on the shelf; it shrinks as the issue lifts */}
              <div
                aria-hidden="true"
                className="mx-auto mt-4 h-3 w-4/5 rounded-[50%] bg-black/70 blur-md transition-all duration-500 group-hover:w-3/5 group-hover:opacity-50"
              />
              <p className={`${monoFont} mt-4 text-[11px] uppercase tracking-[0.16em] text-[#C96C8E]`}>
                {issue.volume} · {formatMonthYear(issue.month, issue.year)}
              </p>
              <p className="mt-2 line-clamp-2 text-[15px] leading-snug text-[#F5F8FA]/75">{issue.summary}</p>
              <span className={`${monoFont} mt-3 inline-flex items-center gap-1.5 text-xs text-[#F5F8FA]/55 transition-colors group-hover:text-white`}>
                <span className="ed-draw">Read PDF</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </span>
              <span className="sr-only">: {issue.issueTitle}, opens in a new tab</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
