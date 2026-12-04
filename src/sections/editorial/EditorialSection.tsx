import type { Article, GazetteIssue } from "./types";
import { GazetteArchive } from "./GazetteArchive";
import { InFocus } from "./InFocus";
import { formatMonthYear } from "./format";
import { monoFont } from "./styles";

interface EditorialSectionProps {
  articles: Article[];
  gazetteIssues: GazetteIssue[];
}

/*
 * Root of the Editorial & Gazette page, rendered inside the shared
 * FacetPageShell. On large screens everything fits on one screen without
 * scrolling: a newspaper masthead, the Gazette sphere at the centre, and a
 * sidebar with every edition and the stories "in focus". Smaller screens
 * stack the same parts.
 */
export function EditorialSection({ articles, gazetteIssues }: EditorialSectionProps) {
  const latest = gazetteIssues[0];

  return (
    <div className="relative isolate flex flex-col gap-4 pb-8 lg:-mt-6 lg:h-[calc(100svh-5.5rem-1px)] lg:min-h-[560px] lg:pb-4 lg:max-[1399px]:h-[calc(100svh-9.1rem)]">
      {/* Atmosphere: soft pink and blue light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[8%] top-[30%] size-[520px] rounded-full bg-[#ED247A]/[0.10] blur-[120px]" />
        <div className="absolute -left-[10%] -top-[10%] size-[420px] rounded-full bg-[#1595D0]/[0.10] blur-[120px]" />
      </div>

      {/* Masthead, like a newspaper's: a dateline, the paper's name in blackletter, a double rule */}
      <header className="ed-in shrink-0">
        <div className={`${monoFont} flex items-center justify-between gap-4 border-t border-white/20 pt-1.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F8FA]/55`}>
          <span>SSN ACM-W · Chennai</span>
          <span className="hidden md:inline">Women in Computing</span>
          {latest && (
            <span>
              {latest.volume} · {formatMonthYear(latest.month, latest.year)}
            </span>
          )}
        </div>
        <h1 className="py-1 text-center font-[family-name:var(--font-editorial-blackletter)] text-6xl leading-none text-white sm:text-7xl [@media(min-width:1024px)_and_(max-height:820px)]:text-[56px] [@media(min-width:1024px)_and_(max-height:780px)]:text-[46px]">
          The Gazette
        </h1>
        <div className="border-t-[3px] border-double border-white/25" />
        <div aria-hidden="true" className="mt-[3px] grid grid-cols-2 gap-[3px]">
          <span className="h-[2px] bg-[#ED247A]/70" />
          <span className="h-[2px] bg-[#1595D0]/70" />
        </div>
      </header>

      <GazetteArchive issues={gazetteIssues} aside={articles.length > 0 && <InFocus articles={articles} />} />
    </div>
  );
}
