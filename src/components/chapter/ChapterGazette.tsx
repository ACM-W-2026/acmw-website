import { ExternalLink, FileText } from "lucide-react";
import { NEWSLETTERS } from "../../data/acmwData";

export default function ChapterGazette() {
  const issues = NEWSLETTERS.filter(
    (issue) => issue.publicationStatus === "published" && issue.mediaClearanceStatus === "cleared-public",
  );

  return (
    <section
      id="chapter-gazette"
      aria-labelledby="chapter-gazette-heading"
      className="relative scroll-mt-24 border-t border-white/10 pt-7"
    >
      <div aria-hidden="true" className="pointer-events-none absolute right-2 top-5 flex items-center gap-2 text-[#1595D0]/60">
        <span className="h-px w-10 bg-gradient-to-r from-transparent to-current" />
        <span className="text-xs">✦</span>
        <span className="h-1 w-1 rounded-full bg-[#C96C8E]" />
      </div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C96C8E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C96C8E]" />
            Published archive
          </span>
          <h1 id="chapter-gazette-heading" className="mt-1 font-serif text-xl text-white sm:text-2xl">
            Chapter Gazette
          </h1>
        </div>
        <span className="font-mono text-xs text-[#F5F8FA]/55">{issues.length} public editions</span>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {issues.map((issue) => (
          <article
            key={issue.id}
            data-testid={`newsletter-card-${issue.id}`}
            className="relative flex flex-col overflow-hidden rounded-2xl border border-[#C96C8E]/25 bg-[#0D121D]/90 p-5 shadow-lg transition-colors duration-300 hover:border-[#C96C8E]/60"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C96C8E]">
                {issue.volume}
              </span>
              {issue.featured ? (
                <span className="rounded-full border border-[#278F9B]/30 bg-[#278F9B]/15 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#278F9B]">
                  Featured issue
                </span>
              ) : null}
            </div>
            <h3 className="font-serif text-lg font-semibold leading-snug text-white">{issue.title}</h3>
            <p className="mb-3 mt-1 font-mono text-xs text-[#F5F8FA]/55">{issue.month}</p>
            <div className="mb-4 flex flex-wrap gap-1.5">
              {issue.tags.map((tag) => (
                <span key={tag} className="rounded-md bg-white/5 px-2 py-1 font-mono text-[9px] text-[#F5F8FA]/65">
                  {tag}
                </span>
              ))}
            </div>
            <ul className="mb-5 flex-1 space-y-1.5 text-xs leading-relaxed text-[#F5F8FA]/75">
              {issue.opportunities.slice(0, 2).map((opportunity) => (
                <li key={opportunity} className="flex items-start gap-2">
                  <span aria-hidden="true" className="mt-0.5 text-[#C96C8E]">•</span>
                  <span>{opportunity}</span>
                </li>
              ))}
              {issue.opportunities.length > 2 ? (
                <li className="pl-3 text-[#F5F8FA]/45">+{issue.opportunities.length - 2} more in this issue</li>
              ) : null}
            </ul>
            <a
              data-testid={`newsletter-link-${issue.id}`}
              href={issue.pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#C96C8E]/35 px-3 py-2 font-mono text-xs font-semibold text-[#C96C8E] transition-colors hover:bg-[#C96C8E]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C96C8E]"
            >
              <FileText className="h-3.5 w-3.5" />
              Read issue
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
