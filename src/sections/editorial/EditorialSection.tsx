import type { Article, GazetteIssue } from "./types";
import { ArticleBrowser } from "./ArticleBrowser";
import { GazetteArchive } from "./GazetteArchive";
import { displayFont, eyebrow, monoFont } from "./styles";

interface EditorialSectionProps {
  articles: Article[];
  gazetteIssues: GazetteIssue[];
}

function SectionHeading({ id, label, title, aside }: { id: string; label: string; title: string; aside?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <span className={`${eyebrow} flex items-center gap-1.5 text-[#C96C8E]`}>
          <span className="h-1.5 w-1.5 rounded-full bg-[#C96C8E]" />
          {label}
        </span>
        <h2 id={id} className={`${displayFont} mt-1 text-3xl font-semibold text-white sm:text-4xl`}>
          {title}
        </h2>
      </div>
      {aside && <span className={`${monoFont} text-xs text-[#F5F8FA]/55`}>{aside}</span>}
    </div>
  );
}

// Root component of the Editorial & Gazette section. It receives its data as
// props so it can be shown both on the /editorial page and, later, inside
// the expanded mosaic region that the global shell controls.
export function EditorialSection({ articles, gazetteIssues }: EditorialSectionProps) {
  const hasSamples = articles.some((article) => article.isSample);

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24">
      <header className="pt-10">
        <span
          className={`${eyebrow} inline-flex items-center gap-2 rounded-full border border-[#C96C8E]/40 bg-[#C96C8E]/10 px-3 py-1.5 text-[#C96C8E]`}
        >
          Ideas &amp; Stories
        </span>
        <h1 className={`${displayFont} mt-5 text-5xl font-semibold leading-tight text-white sm:text-6xl`}>
          Editorial &amp; Gazette
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#F5F8FA]/70">
          Ideas, stories and perspectives from our community: blogs, editorials and chapter news, plus the
          monthly Gazette archive.
        </p>
      </header>

      <section aria-labelledby="articles-heading" className="mt-14">
        <SectionHeading id="articles-heading" label="Latest writing" title="Articles" />
        {hasSamples && (
          <p className="mb-6 rounded-lg border border-[#278F9B]/30 bg-[#278F9B]/10 px-4 py-3 text-sm text-[#F5F8FA]/75">
            These articles are placeholders to preview the layout. Real articles will replace them.
          </p>
        )}
        <ArticleBrowser articles={articles} />
      </section>

      <section aria-labelledby="gazette-heading" className="mt-20">
        <SectionHeading
          id="gazette-heading"
          label="Published archive"
          title="The Gazette"
          aside={`${gazetteIssues.length} monthly editions`}
        />
        <GazetteArchive issues={gazetteIssues} />
      </section>
    </div>
  );
}
