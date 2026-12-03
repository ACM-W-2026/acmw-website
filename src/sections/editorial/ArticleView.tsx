import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { CSSProperties } from "react";
import type { Article } from "./types";
import { formatDate, readingMinutes } from "./format";
import { ArticleCover } from "./Covers";
import { FeatureCard } from "./ArticleCard";
import { SampleBadge } from "./SampleBadge";
import { CATEGORY_COLOURS, displayFont, focusRing, monoFont } from "./styles";

export function ArticleView({ article, related }: { article: Article; related: Article[] }) {
  const colour = CATEGORY_COLOURS[article.category];
  const [first, ...others] = article.body;

  return (
    <div className="pb-8">
      {/* Reading progress, pinned to the top of the window */}
      <div
        aria-hidden="true"
        className="ed-progress fixed inset-x-0 top-0 z-50 h-[3px]"
        style={{ background: `linear-gradient(90deg, ${colour}, #ED247A)` }}
      />

      <article className="mx-auto max-w-3xl">
        <Link
          href="/editorial"
          className={`${monoFont} group inline-flex items-center gap-2 rounded text-xs uppercase tracking-[0.14em] text-[#F5F8FA]/60 transition-colors hover:text-[#C96C8E] ${focusRing}`}
        >
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
          All stories
        </Link>

        <header className="ed-in mt-10">
          <div className={`${monoFont} flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.16em]`}>
            <span className="flex items-center gap-1.5" style={{ color: colour }}>
              <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: colour }} />
              {article.category}
            </span>
            {article.isSample && <SampleBadge />}
          </div>
          <h1 className={`${displayFont} mt-5 text-5xl font-semibold leading-[1.02] text-white sm:text-6xl`}>
            {article.title}
          </h1>
          <div className={`${monoFont} mt-8 flex flex-wrap gap-x-8 gap-y-3 border-y border-white/10 py-4 text-xs`}>
            <p>
              <span className="block text-[10px] uppercase tracking-[0.16em] text-[#F5F8FA]/40">Written by</span>
              <span className="text-[#F5F8FA]/85">{article.author}</span>
            </p>
            <p>
              <span className="block text-[10px] uppercase tracking-[0.16em] text-[#F5F8FA]/40">Published</span>
              <time dateTime={article.publishDate} className="text-[#F5F8FA]/85">
                {formatDate(article.publishDate)}
              </time>
            </p>
            <p>
              <span className="block text-[10px] uppercase tracking-[0.16em] text-[#F5F8FA]/40">Reading time</span>
              <span className="text-[#F5F8FA]/85">{readingMinutes(article.body)} min</span>
            </p>
          </div>
        </header>

        <div className="ed-in group mt-10 overflow-hidden rounded-[28px] border border-white/10" style={{ "--ed-delay": "0.15s" } as CSSProperties}>
          <ArticleCover article={article} className="aspect-[16/9]" />
        </div>

        <div className="mt-12 space-y-6 text-[18px] leading-8 text-[#F5F8FA]/85">
          {first && (
            <p
              className="first-letter:float-left first-letter:mr-3 first-letter:mt-1.5 first-letter:font-[family-name:var(--font-editorial-display)] first-letter:text-7xl first-letter:font-semibold first-letter:leading-[0.75] first-letter:text-[var(--drop)]"
              style={{ "--drop": colour } as CSSProperties}
            >
              {first}
            </p>
          )}
          {others.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <p aria-hidden="true" className="mt-12 text-center text-[#C96C8E]">
          ✦
        </p>

        {article.tags.length > 0 && (
          <ul className="mt-8 flex flex-wrap justify-center gap-2" aria-label="Tags">
            {article.tags.map((tag) => (
              <li key={tag} className={`${monoFont} rounded-full border border-white/10 px-3 py-1 text-xs text-[#F5F8FA]/65`}>
                #{tag}
              </li>
            ))}
          </ul>
        )}
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-28 border-t border-white/15 pt-5">
          <p className={`${monoFont} text-[11px] uppercase tracking-[0.18em] text-[#C96C8E]`}>Keep reading</p>
          <h2 id="related-heading" className={`${displayFont} mt-2 mb-10 text-4xl font-semibold text-white sm:text-5xl`}>
            More from Editorial
          </h2>
          <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
            {related.map((item, i) => (
              <FeatureCard key={item.slug} article={item} number={i + 1} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
