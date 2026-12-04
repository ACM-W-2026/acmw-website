import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ViewTransition, type CSSProperties } from "react";
import type { Article, ArticleBlock } from "./types";
import { formatDate, readingMinutes } from "./format";
import { ArticleCover } from "./Covers";
import { GalleryCard } from "./ArticleCard";
import { coverTransitionName } from "./art";
import { StoryGallery } from "./StoryGallery";
import { ScrollToTop } from "./ScrollToTop";
import { SampleBadge } from "./SampleBadge";
import { CATEGORY_COLOURS, displayFont, focusRing, monoFont } from "./styles";

/*
 * A single story. The cover photo fills the whole first screen like a film
 * still, with the headline at the bottom left. Scrolling down, the photo sinks
 * away and fades into the page while the article rises over it. The body mixes
 * paragraphs with large pull quotes and photos.
 */
export function ArticleView({ article, related }: { article: Article; related: Article[] }) {
  const colour = CATEGORY_COLOURS[article.category];
  const firstParagraph = article.body.findIndex((block) => typeof block === "string");

  return (
    <div className="pb-8">
      <ScrollToTop />
      {/* Reading progress, pinned to the top of the window */}
      <div
        aria-hidden="true"
        className="ed-progress fixed inset-x-0 top-0 z-50 h-[3px]"
        style={{ background: `linear-gradient(90deg, ${colour}, #ED247A)` }}
      />

      {/* Cinematic intro. The cover shares its transition name with the story's
          gallery card, so the card's photo grows into this. */}
      <div className="relative -mt-10 ml-[calc(50%-50vw)] w-screen">
        <ViewTransition name={coverTransitionName(article.slug)} share="ed-morph" default="none">
          <div className="relative h-[calc(100svh-4.5rem)] min-h-[560px] overflow-hidden bg-[#0B1018] max-[1399px]:h-[calc(100svh-7.5rem)]">
            <div className="ed-sink absolute inset-0">
              <ArticleCover article={article} className="absolute inset-0" sizes="100vw" priority />
            </div>
          </div>
        </ViewTransition>
        {/* Darken toward the bottom left, where the headline sits, and melt into the page */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#0D131C_0%,rgba(13,19,28,0.75)_28%,rgba(13,19,28,0.1)_62%,rgba(13,19,28,0.35)_100%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(13,19,28,0.7),rgba(13,19,28,0)_65%)]" />

        <header className="absolute inset-0 flex flex-col justify-between px-4 pb-10 pt-8 sm:px-10 sm:pb-14 lg:px-16">
          <Link
            href="/editorial"
            className={`${monoFont} ed-in group inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-black/25 px-4 py-2 text-xs uppercase tracking-[0.14em] text-white/80 backdrop-blur-sm transition-colors hover:border-white/50 hover:text-white ${focusRing}`}
          >
            <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
            All stories
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="ed-in max-w-5xl" style={{ "--ed-delay": "0.35s" } as CSSProperties}>
              {/* Category and author sit above the headline */}
              <div className={`${monoFont} flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] uppercase tracking-[0.16em]`}>
                <span className="flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 backdrop-blur-sm" style={{ color: colour }}>
                  <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: colour }} />
                  {article.category}
                </span>
                <span className="text-white/85">
                  <span className="text-white/50">By </span>
                  {article.author}
                </span>
                {article.isSample && <SampleBadge />}
              </div>
              <h1 className={`${displayFont} mt-5 text-5xl font-semibold leading-[0.95] text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.55)] sm:text-7xl lg:text-8xl`}>
                {article.title}
              </h1>
              {article.standfirst && (
                <p className={`mt-5 max-w-2xl text-lg leading-relaxed text-white/80 sm:text-xl`}>{article.standfirst}</p>
              )}
              <p className={`${monoFont} mt-6 flex flex-wrap gap-x-3 text-xs text-white/70`}>
                <time dateTime={article.publishDate}>{formatDate(article.publishDate)}</time>
                <span aria-hidden="true">·</span>
                <span>{readingMinutes(article.body)} min read</span>
              </p>
            </div>

            {/* Scroll cue */}
            <p aria-hidden="true" className={`${monoFont} ed-in hidden items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-white/60 md:flex`} style={{ "--ed-delay": "0.7s" } as CSSProperties}>
              Scroll to read
              <span className="relative block h-12 w-px overflow-hidden bg-white/20">
                <span className="ed-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-white" />
              </span>
            </p>
          </div>
        </header>
      </div>
      {article.cover?.credit && (
        <p className={`${monoFont} mt-3 text-right text-[10px] uppercase tracking-[0.14em] text-[#F5F8FA]/35`}>{article.cover.credit}</p>
      )}

      <article className="mx-auto mt-12 max-w-3xl">
        {/* The title above is this article's h1; this wrapper holds the body. */}
        <div className="text-[18px] leading-8 text-[#F5F8FA]/85">
          {article.body.map((block, index) => (
            <Block key={index} block={block} lead={index === firstParagraph} colour={colour} />
          ))}
        </div>

        <p aria-hidden="true" className="mt-14 text-center text-[#C96C8E]">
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

function Block({ block, lead, colour }: { block: ArticleBlock; lead: boolean; colour: string }) {
  if (typeof block === "string") {
    return lead ? (
      // Opening paragraph: a little larger, with a drop cap
      <p
        className="mt-6 text-[21px] leading-9 text-[#F5F8FA]/90 first-letter:float-left first-letter:mr-3 first-letter:mt-1.5 first-letter:font-[family-name:var(--font-editorial-display)] first-letter:text-8xl first-letter:font-semibold first-letter:leading-[0.72] first-letter:text-[var(--drop)]"
        style={{ "--drop": colour } as CSSProperties}
      >
        {block}
      </p>
    ) : (
      <p className="mt-6">{block}</p>
    );
  }

  if (block.type === "quote") {
    return (
      <figure className="ed-reveal relative my-20 border-y border-white/15 py-12 sm:-mx-16 lg:-mx-28">
        <span aria-hidden="true" className={`${displayFont} absolute -top-12 left-0 select-none text-[9rem] leading-none text-[#C96C8E]`}>
          “
        </span>
        <blockquote className={`${displayFont} text-4xl font-semibold italic leading-[1.1] text-white sm:text-5xl lg:text-6xl`}>
          {block.text}
        </blockquote>
        {block.attribution && (
          <figcaption className={`${monoFont} mt-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-[#C96C8E]`}>
            <span aria-hidden="true" className="h-px w-8 bg-[#C96C8E]" />
            {block.attribution}
          </figcaption>
        )}
      </figure>
    );
  }

  const caption = (block.caption || block.image.credit) && (
    <figcaption className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-[#F5F8FA]/55">
      {block.caption && <span>{block.caption}</span>}
      {block.image.credit && <span className={`${monoFont} text-[10px] uppercase tracking-[0.14em] text-[#F5F8FA]/35`}>{block.image.credit}</span>}
    </figcaption>
  );

  if (block.size === "full") {
    return (
      <figure className="my-20 ml-[calc(50%-50vw)] w-screen">
        <div className="ed-unmask-scroll relative h-[75svh] min-h-[360px] overflow-hidden bg-[#0B1018]">
          <Image src={block.image.src} alt={block.image.alt} fill sizes="100vw" className="ed-parallax-y object-cover" />
        </div>
        <div className="mx-auto max-w-3xl px-4 sm:px-0">{caption}</div>
      </figure>
    );
  }

  return (
    <figure className="my-16 sm:-mx-16 lg:-mx-40">
      <div className="ed-unmask-scroll relative aspect-[3/2] overflow-hidden rounded-[18px] bg-[#0B1018]">
        <Image src={block.image.src} alt={block.image.alt} fill sizes="(min-width: 1024px) 1100px, 100vw" className="ed-parallax-y object-cover" />
      </div>
      {caption}
    </figure>
  );
}
