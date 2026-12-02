import Link from "next/link";
import type { Article } from "./types";
import { formatDate, readingMinutes } from "./format";
import { ArticleCover } from "./Covers";
import { ArticleCard } from "./ArticleCard";
import { SampleBadge } from "./SampleBadge";
import { CATEGORY_COLOURS, displayFont, eyebrow, focusRing, monoFont } from "./styles";

export function ArticleView({ article, related }: { article: Article; related: Article[] }) {
  const colour = CATEGORY_COLOURS[article.category];
  return (
    <div className="mx-auto max-w-6xl px-6 pb-24">
      <article className="mx-auto max-w-3xl pt-10">
        <Link href="/editorial" className={`${monoFont} rounded text-xs text-[#C96C8E] hover:underline ${focusRing}`}>
          ← All articles
        </Link>

        <header className="mt-8">
          <div className="flex items-center gap-3">
            <span className={`${eyebrow} flex items-center gap-1.5`} style={{ color: colour }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: colour }} />
              {article.category}
            </span>
            {article.isSample && <SampleBadge />}
          </div>
          <h1 className={`${displayFont} mt-4 text-4xl font-semibold leading-tight text-white sm:text-5xl`}>
            {article.title}
          </h1>
          <p className={`${monoFont} mt-5 text-xs text-[#F5F8FA]/55`}>
            By {article.author} · <time dateTime={article.publishDate}>{formatDate(article.publishDate)}</time> ·{" "}
            {readingMinutes(article.body)} min read
          </p>
        </header>

        <ArticleCover article={article} className="mt-8 aspect-[16/9] rounded-2xl border border-white/10" />

        <div className="mt-10 space-y-6 text-[17px] leading-8 text-[#F5F8FA]/85">
          {article.body.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        {article.tags.length > 0 && (
          <ul className="mt-10 flex flex-wrap gap-2 border-t border-white/10 pt-6" aria-label="Tags">
            {article.tags.map((tag) => (
              <li key={tag} className={`${monoFont} rounded-md bg-white/5 px-2.5 py-1 text-xs text-[#F5F8FA]/65`}>
                #{tag}
              </li>
            ))}
          </ul>
        )}
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-20">
          <h2 id="related-heading" className={`${displayFont} mb-6 text-3xl font-semibold text-white`}>
            More from Editorial
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {related.map((item) => (
              <ArticleCard key={item.slug} article={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
