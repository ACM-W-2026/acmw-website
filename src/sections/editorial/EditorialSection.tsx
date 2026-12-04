import type { ReactNode } from "react";
import type { Article, GazetteIssue } from "./types";
import { ArticleBrowser } from "./ArticleBrowser";
import { StoryHero } from "./StoryHero";
import { GazetteArchive } from "./GazetteArchive";
import { formatMonthYear } from "./format";
import { pad2 } from "./art";
import { CATEGORY_COLOURS, displayFont, monoFont } from "./styles";

interface EditorialSectionProps {
  articles: Article[];
  gazetteIssues: GazetteIssue[];
}

function SectionHeading({ id, kicker, title, children }: { id: string; kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-10 border-t border-white/15 pt-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={`${monoFont} text-[11px] uppercase tracking-[0.18em] text-[#C96C8E]`}>{kicker}</p>
          <h2 id={id} className={`${displayFont} mt-2 text-5xl font-semibold leading-none text-white sm:text-6xl`}>
            {title}
          </h2>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Newspaper-style strip: edition line, intro, numbers and a headline ticker. */
function Masthead({ articles, gazetteIssues }: EditorialSectionProps) {
  const latest = gazetteIssues[0];
  const desks = new Set(articles.map((a) => a.category)).size;
  const stats = [
    { value: pad2(articles.length), label: "Stories" },
    { value: pad2(gazetteIssues.length), label: "Gazette issues" },
    { value: pad2(desks), label: "Desks" },
  ];

  return (
    <div className="ed-in">
      <div className={`${monoFont} flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-y-[3px] border-double border-white/20 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#F5F8FA]/55`}>
        <span>The Editorial Desk</span>
        <span className="hidden sm:inline">SSN ACM-W · Chennai</span>
        {latest && (
          <span>
            {latest.volume} · {formatMonthYear(latest.month, latest.year)}
          </span>
        )}
      </div>

      <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
        <p className={`${displayFont} max-w-2xl text-3xl leading-[1.2] text-[#F5F8FA]/90 sm:text-[2.4rem]`}>
          Ideas, stories and perspectives from our community: <em className="text-[#C96C8E]">blogs</em>,{" "}
          <em className="text-[#C96C8E]">editorials</em> and chapter news, plus every issue of the monthly Gazette.
        </p>
        <dl className="grid grid-cols-3 divide-x divide-white/10 border-l border-white/10 lg:border-l-0">
          {stats.map((stat) => (
            <div key={stat.label} className="px-5">
              <dt className={`${monoFont} text-[10px] uppercase tracking-[0.16em] text-[#F5F8FA]/45`}>{stat.label}</dt>
              <dd className={`${displayFont} mt-1 text-5xl font-semibold leading-none text-white`}>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Headline ticker (decorative: every headline is also listed below) */}
      {articles.length > 0 && (
        <div aria-hidden="true" className="ed-ticker relative overflow-hidden border-y border-white/10 py-3">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#0D131C] to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#0D131C] to-transparent" />
          <div className="ed-ticker-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {articles.map((article) => (
                  <span key={article.slug} className="flex items-center whitespace-nowrap">
                    <span className={`${monoFont} mx-6 text-[10px] uppercase tracking-[0.18em]`} style={{ color: CATEGORY_COLOURS[article.category] }}>
                      {article.category}
                    </span>
                    <span className={`${displayFont} text-xl text-[#F5F8FA]/80`}>{article.title}</span>
                    <span className="ml-6 text-[#C96C8E]">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Root component of the Editorial & Gazette section, rendered inside the
// shared FacetPageShell. It receives its data as props so it can also be
// shown inside an expanded mosaic region later.
export function EditorialSection({ articles, gazetteIssues }: EditorialSectionProps) {
  const hasSamples = articles.some((article) => article.isSample);

  return (
    <div className="pb-8">
      {/* The badge and page title come from the shared FacetPageShell header. */}
      <Masthead articles={articles} gazetteIssues={gazetteIssues} />

      <section aria-labelledby="articles-heading" className="mt-20">
        <SectionHeading id="articles-heading" kicker="Latest writing" title="Stories" />
        {hasSamples && (
          <p className="mb-8 flex items-start gap-3 text-sm text-[#F5F8FA]/65">
            <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#278F9B]" />
            These articles are placeholders to preview the layout. Real articles will replace them.
          </p>
        )}
        <StoryHero stories={articles.slice(0, 3)} />
        <div className="mt-24">
          <ArticleBrowser articles={articles} />
        </div>
      </section>

      <section aria-labelledby="gazette-heading" className="mt-32">
        <SectionHeading id="gazette-heading" kicker="Monthly newsletter" title="The Gazette">
          <p className={`${monoFont} text-xs text-[#F5F8FA]/55`}>{gazetteIssues.length} editions published</p>
        </SectionHeading>
        <GazetteArchive issues={gazetteIssues} />
      </section>
    </div>
  );
}
