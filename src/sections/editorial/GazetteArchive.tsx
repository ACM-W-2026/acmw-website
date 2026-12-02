import type { GazetteIssue } from "./types";
import { formatMonthYear } from "./format";
import { GazetteCover } from "./Covers";
import { CornerBrackets } from "./CornerBrackets";
import { cardSurface, displayFont, eyebrow, monoFont } from "./styles";

export function GazetteArchive({ issues }: { issues: GazetteIssue[] }) {
  if (issues.length === 0) {
    return <p className="text-[#F5F8FA]/60">No Gazette issues have been published yet.</p>;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {issues.map((issue) => (
        <article key={`${issue.year}-${issue.month}`} className={`group flex flex-col p-5 ${cardSurface}`}>
          <CornerBrackets />
          <div className="flex gap-4">
            <GazetteCover issue={issue} className="aspect-[3/4] w-24 shrink-0 rounded-md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`${eyebrow} text-[#C96C8E]`}>{issue.volume}</span>
                {issue.featured && (
                  <span
                    className={`${monoFont} rounded-full border border-[#278F9B]/30 bg-[#278F9B]/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#278F9B]`}
                  >
                    Latest
                  </span>
                )}
              </div>
              <h3 className={`${displayFont} mt-2 text-xl font-semibold leading-snug text-white`}>
                {issue.issueTitle}
              </h3>
              <p className={`${monoFont} mt-1 text-xs text-[#F5F8FA]/55`}>
                {formatMonthYear(issue.month, issue.year)}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm text-[#F5F8FA]/75">{issue.summary}</p>

          <ul className="mt-3 flex-1 space-y-1.5 text-xs leading-relaxed text-[#F5F8FA]/70">
            {issue.highlights.slice(0, 2).map((item) => (
              <li key={item} className="flex gap-2">
                <span aria-hidden="true" className="text-[#C96C8E]">•</span>
                <span>{item}</span>
              </li>
            ))}
            {issue.highlights.length > 2 && (
              <li className="pl-3.5 text-[#F5F8FA]/45">+{issue.highlights.length - 2} more in this issue</li>
            )}
          </ul>

          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Topics">
            {issue.tags.map((tag) => (
              <li key={tag} className={`${monoFont} rounded-md bg-white/5 px-2 py-1 text-[10px] text-[#F5F8FA]/65`}>
                {tag}
              </li>
            ))}
          </ul>

          <a
            href={issue.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${monoFont} mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#C96C8E]/35 text-xs font-semibold text-[#C96C8E] transition-colors hover:bg-[#C96C8E]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C96C8E]`}
          >
            Read issue (PDF)
            <span aria-hidden="true">↗</span>
            <span className="sr-only">, {issue.issueTitle}, opens in a new tab</span>
          </a>
        </article>
      ))}
    </div>
  );
}
