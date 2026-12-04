import type { Article, GazetteIssue } from "./types";
import { GazetteArchive } from "./GazetteArchive";
import { InFocus } from "./InFocus";
import { formatMonthYear } from "./format";
import { pad2 } from "./art";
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
  const first = gazetteIssues[gazetteIssues.length - 1];
  const stats = [
    { value: pad2(gazetteIssues.length), label: "Issues" },
    { value: pad2(articles.length), label: "Stories" },
    ...(first ? [{ value: String(first.year), label: "Since" }] : []),
  ];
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

      {/* Masthead: edition line, the paper's name with a one-line intro and numbers, then the ticker */}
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

        <div className="grid items-center gap-x-8 gap-y-3 py-3 md:grid-cols-[auto_minmax(0,1fr)] xl:grid-cols-[auto_minmax(0,1fr)_auto]">
          <h1 className={`${displayFont} text-5xl font-semibold leading-none text-white`}>
            The <em className="text-[#C96C8E]">Gazette</em>
          </h1>
          <p className={`${displayFont} max-w-2xl text-xl leading-snug text-[#F5F8FA]/85 md:border-l md:border-white/15 md:pl-8`}>
            Every issue of our <em className="text-[#C96C8E]">monthly newsletter</em>, plus <em className="text-[#C96C8E]">features</em> and{" "}
            <em className="text-[#C96C8E]">notes</em> on women in computing.
          </p>
          <dl className="hidden grid-cols-3 divide-x divide-white/10 xl:grid">
            {stats.map((stat) => (
              <div key={stat.label} className="px-5">
                <dt className={`${monoFont} text-[10px] uppercase tracking-[0.16em] text-[#F5F8FA]/45`}>{stat.label}</dt>
                <dd className={`${displayFont} mt-0.5 text-3xl font-semibold leading-none text-white`}>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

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
