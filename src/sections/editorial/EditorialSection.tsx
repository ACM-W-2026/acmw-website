import type { Article, GazetteIssue } from "./types";
import { GazetteArchive } from "./GazetteArchive";
import { ClippingPile } from "./ClippingPile";
import { formatMonthYear } from "./format";
import { displayFont, monoFont } from "./styles";

interface EditorialSectionProps {
  articles: Article[];
  gazetteIssues: GazetteIssue[];
}

/*
 * Root of the Editorial & Gazette page, rendered inside the shared
 * FacetPageShell. On large screens everything fits on one screen without
 * scrolling: a newspaper masthead, a ticker of what the latest issues carry,
 * the Gazette sphere at the centre and the articles as newspaper clippings
 * in the sidebar. Smaller screens stack the same parts.
 */
export function EditorialSection({ articles, gazetteIssues }: EditorialSectionProps) {
  const latest = gazetteIssues[0];
  // Real headlines: the opportunities carried by the three latest issues.
  const headlines = gazetteIssues.slice(0, 3).flatMap((issue) => issue.highlights);

  return (
    <div className="relative isolate flex flex-col gap-4 pb-8 lg:-mt-6 lg:h-[calc(100svh-5.5rem-1px)] lg:min-h-[560px] lg:[@media(max-height:820px)]:gap-3 lg:pb-4 lg:max-[1399px]:h-[calc(100svh-9.1rem)]">
      {/* Atmosphere: soft pink and blue light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[8%] top-[30%] size-[520px] rounded-full bg-[#ED247A]/[0.10] blur-[120px]" />
        <div className="absolute -left-[10%] -top-[10%] size-[420px] rounded-full bg-[#1595D0]/[0.10] blur-[120px]" />
      </div>

      {/* Masthead */}
      <header className="ed-in shrink-0">
        <div className={`${monoFont} flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-y-[3px] border-double border-white/20 py-2 text-[10px] uppercase tracking-[0.18em] text-[#F5F8FA]/55`}>
          <span>The Editorial Desk</span>
          <span className="hidden sm:inline">SSN ACM-W · Chennai</span>
          {latest && (
            <span>
              {latest.volume} · {formatMonthYear(latest.month, latest.year)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-center gap-5 pt-4 sm:gap-8 [@media(max-height:820px)]:pt-2">
          <span aria-hidden="true" className="hidden h-px max-w-[260px] flex-1 bg-gradient-to-r from-transparent to-[#ED247A]/60 sm:block" />
          <div className="text-center">
            <p className={`${monoFont} text-[10px] uppercase tracking-[0.3em] text-[#ED247A] [@media(max-height:820px)]:hidden`}>Editorial &amp; Gazette</p>
            <h1 className={`${displayFont} mt-1 text-6xl font-semibold italic leading-none text-[#F6E7EE] drop-shadow-[0_0_30px_rgba(237,36,122,0.35)] lg:text-7xl [@media(max-height:820px)]:text-5xl`}>
              The Gazette
            </h1>
            <p className={`${monoFont} mt-2 text-[10px] uppercase tracking-[0.4em] text-[#F5F8FA]/50`}>The SSN ACM-W digital newsletter</p>
          </div>
          <span aria-hidden="true" className="hidden h-px max-w-[260px] flex-1 bg-gradient-to-l from-transparent to-[#1595D0]/60 sm:block" />
        </div>
      </header>

      {/* Ticker (decorative: each issue's highlights are listed beside the sphere) */}
      {headlines.length > 0 && (
        <div aria-hidden="true" className="ed-ticker flex shrink-0 items-center overflow-hidden rounded-full border border-white/10 bg-white/[0.03]">
          <span className={`${monoFont} z-10 shrink-0 rounded-full bg-[linear-gradient(90deg,#8E3F5E,#ED247A)] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white`}>
            In the Gazette
          </span>
          <div className="relative min-w-0 flex-1 overflow-hidden">
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#0D131C] to-transparent" />
            <div className="ed-ticker-track">
              {[0, 1].map((copy) => (
                <div key={copy} className="flex shrink-0 items-center">
                  {headlines.map((headline) => (
                    <span key={headline} className="flex items-center whitespace-nowrap px-5 text-[13px] text-[#F5F8FA]/75">
                      <span className="mr-3 text-[8px] text-[#ED247A]">◆</span>
                      {headline}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <GazetteArchive
        issues={gazetteIssues}
        aside={
          articles.length > 0 && (
            <section aria-labelledby="clippings-heading" className="flex h-full min-h-0 flex-col">
              <div className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-2">
                <h2 id="clippings-heading" className={`${monoFont} text-[11px] uppercase tracking-[0.2em] text-white/80`}>
                  The clippings desk
                </h2>
                <span className={`${monoFont} text-[10px] uppercase tracking-[0.16em] text-[#ED247A]`}>Stories</span>
              </div>
              <p className={`${displayFont} mt-2 text-[15px] italic leading-snug text-white/55 [@media(max-height:820px)]:hidden`}>
                Features and notes on women in computing, cut from our pages.
              </p>
              <div className="mt-3 flex min-h-0 flex-1 flex-col">
                <ClippingPile articles={articles} />
              </div>
            </section>
          )
        }
      />
    </div>
  );
}
