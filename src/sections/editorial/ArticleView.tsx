import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ViewTransition, type CSSProperties } from "react";
import type { Article } from "./types";
import { formatDate, readingMinutes } from "./format";
import { ArticleCover } from "./Covers";
import { GalleryCard } from "./ArticleCard";
import { coverTransitionName } from "./art";
import { StoryGallery } from "./StoryGallery";
import { ScrollToTop } from "./ScrollToTop";
import { SampleBadge } from "./SampleBadge";
import { CATEGORY_COLOURS, displayFont, focusRing, monoFont } from "./styles";

export function ArticleView({ article, related }: { article: Article; related: Article[] }) {
  const colour = CATEGORY_COLOURS[article.category];
  const [first, ...others] = article.body;

  return (
    <div className="pb-8">
      <ScrollToTop />
      {/* Reading progress, pinned to the top of the window */}
      <div
        aria-hidden="true"
        className="ed-progress fixed inset-x-0 top-0 z-50 h-[3px]"
        style={{ background: `linear-gradient(90deg, ${colour}, #ED247A)` }}
      />

      {/* Full-screen cover. Shares its transition name with the story's
          gallery card, so the card's photo grows into this. */}
      <div className="relative -mt-10 ml-[calc(50%-50vw)] w-screen">
        <ViewTransition name={coverTransitionName(article.slug)} share="ed-morph" default="none">
          <div className="relative h-[calc(100svh-7.5rem)] max-h-[920px] min-h-[480px] overflow-hidden bg-[#0B1018]">
            <div className="ed-sink absolute inset-0">
              <ArticleCover article={article} className="absolute inset-0" sizes="100vw" priority />
            </div>
          </div>
        </ViewTransition>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D131C] via-[#0D131C]/45 to-[#0D131C]/5" />

        <header className="absolute inset-x-0 bottom-0">
          <div className="ed-in mx-auto max-w-5xl px-4 pb-10 sm:px-8 sm:pb-14" style={{ "--ed-delay": "0.35s" } as CSSProperties}>
            <Link
              href="/editorial"
              className={`${monoFont} group inline-flex items-center gap-2 rounded text-xs uppercase tracking-[0.14em] text-white/70 transition-colors hover:text-white ${focusRing}`}
            >
              <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
              All stories
            </Link>
            <div className={`${monoFont} mt-6 flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.16em]`}>
              <span className="flex items-center gap-1.5" style={{ color: colour }}>
                <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: colour }} />
                {article.category}
              </span>
              {article.isSample && <SampleBadge />}
            </div>
            <h1 className={`${displayFont} mt-4 max-w-4xl text-5xl font-semibold leading-[0.98] text-white drop-shadow-[0_2px_20px_rgba(0,0,0,0.5)] sm:text-7xl`}>
              {article.title}
            </h1>
            <div className={`${monoFont} mt-8 flex flex-wrap gap-x-10 gap-y-3 text-xs`}>
              <p>
                <span className="block text-[10px] uppercase tracking-[0.16em] text-white/50">Written by</span>
                <span className="text-white/90">{article.author}</span>
              </p>
              <p>
                <span className="block text-[10px] uppercase tracking-[0.16em] text-white/50">Published</span>
                <time dateTime={article.publishDate} className="text-white/90">
                  {formatDate(article.publishDate)}
                </time>
              </p>
              <p>
                <span className="block text-[10px] uppercase tracking-[0.16em] text-white/50">Reading time</span>
                <span className="text-white/90">{readingMinutes(article.body)} min</span>
              </p>
            </div>
          </div>
        </header>
      </div>
      {article.cover?.credit && (
        <p className={`${monoFont} mt-3 text-right text-[10px] uppercase tracking-[0.14em] text-[#F5F8FA]/35`}>
          {article.cover.credit}
        </p>
      )}

      <article className="mx-auto mt-14 max-w-3xl">
        {/* The title above is this article's h1; this wrapper holds the body. */}
        <div className="space-y-6 text-[18px] leading-8 text-[#F5F8FA]/85">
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
          <h2 id="related-heading" className={`${displayFont} mt-2 mb-6 text-4xl font-semibold text-white sm:text-5xl`}>
            More from Editorial
          </h2>
          <StoryGallery label="More stories">
            {related.map((item, i) => (
              <GalleryCard key={item.slug} article={item} number={i + 1} index={i} />
            ))}
          </StoryGallery>
        </section>
      )}
    </div>
  );
}
