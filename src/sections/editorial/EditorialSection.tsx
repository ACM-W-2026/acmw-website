import type { Article, GazetteIssue } from "./types";
import { GazetteArchive } from "./GazetteArchive";
import { InFocus } from "./InFocus";
import { formatMonthYear } from "./format";
import { CATEGORY_COLOURS, displayFont, monoFont } from "./styles";

interface EditorialSectionProps {
  articles: Article[];
  gazetteIssues: GazetteIssue[];
}

/*
 * Root of the Editorial & Gazette page, rendered inside the shared
 * FacetPageShell. On large screens everything fits on one screen without
 * scrolling: a slim newspaper masthead with a headline ticker, the Gazette
 * sphere at the centre and the stories "in focus" in the sidebar. Smaller
 * screens stack the same parts.
 */
export function EditorialSection({ articles, gazetteIssues }: EditorialSectionProps) {
  const latest = gazetteIssues[0];
  // Ticker: the stories, then what the latest Gazette carries.
  const ticker = [
    ...articles.map((a) => ({ key: a.slug, label: a.category, colour: CATEGORY_COLOURS[a.category], text: a.title })),
    ...(latest?.highlights ?? []).map((h) => ({ key: h, label: "Gazette", colour: "#ED247A", text: h })),
  ];

  return (
    <div className="relative isolate flex flex-col gap-4 pb-8 lg:-mt-6 lg:h-[calc(100svh-5.5rem-1px)] lg:min-h-[560px] lg:pb-4 lg:max-[1399px]:h-[calc(100svh-9.1rem)]">
      {/* Atmosphere: soft pink and blue light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[8%] top-[30%] size-[520px] rounded-full bg-[#ED247A]/[0.10] blur-[120px]" />
        <div className="absolute -left-[10%] -top-[10%] size-[420px] rounded-full bg-[#1595D0]/[0.10] blur-[120px]" />
      </div>

      {/* Masthead: edition line, the paper's name, then the ticker */}
      <header className="ed-in shrink-0">
        <div className={`${monoFont} flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-y-[3px] border-double border-white/20 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F8FA]/55`}>
          <span>The Editorial Desk</span>
          <span className="hidden sm:inline">SSN ACM-W · Chennai</span>
          {latest && (
            <span>
              {latest.volume} · {formatMonthYear(latest.month, latest.year)}
            </span>
          )}
        </div>

        {/* The paper's name, centred and bold like a newspaper's, with a soft pink glow */}
        <h1
          className={`${displayFont} py-2.5 text-center text-6xl font-bold leading-none text-white [text-shadow:0_0_28px_rgba(237,36,122,0.35)] [@media(min-width:1024px)_and_(max-height:820px)]:text-[52px]`}
        >
          The <em className="text-[#ED5A9A] [text-shadow:0_0_24px_rgba(237,36,122,0.6)]">Gazette</em>
        </h1>

        {/* Headline ticker (decorative: every headline is also on the page) */}
        {ticker.length > 0 && (
          <div aria-hidden="true" className="ed-ticker relative overflow-hidden border-y border-white/10 py-2">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#0D131C] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#0D131C] to-transparent" />
            <div className="ed-ticker-track">
              {[0, 1].map((copy) => (
                <div key={copy} className="flex shrink-0 items-center">
                  {ticker.map((item) => (
                    <span key={item.key} className="flex items-center whitespace-nowrap">
                      <span className={`${monoFont} mx-5 text-[10px] uppercase tracking-[0.18em]`} style={{ color: item.colour }}>
                        {item.label}
                      </span>
                      <span className={`${displayFont} text-lg text-[#F5F8FA]/80`}>{item.text}</span>
                      <span className="ml-5 text-[#C96C8E]">✦</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      <GazetteArchive issues={gazetteIssues} aside={articles.length > 0 && <InFocus articles={articles} />} />
    </div>
  );
}
