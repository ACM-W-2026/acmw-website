import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Article } from "./types";
import { formatDate, readingMinutes } from "./format";
import { ArticleCover } from "./Covers";
import { SampleBadge } from "./SampleBadge";
import { pad2 } from "./art";
import { CATEGORY_COLOURS, displayFont, focusRing, monoFont } from "./styles";

// Three ways to show a story, like a magazine front page:
//  - LeadStory:   the newest article, large, cover beside the headline
//  - FeatureCard: the next two, as tall cards
//  - IndexRow:    everything else, as a numbered table of contents
// In each, the headline link stretches over the whole item (::after), so the
// entire area is clickable while screen readers hear one simple link.

function Meta({ article }: { article: Article }) {
  const colour = CATEGORY_COLOURS[article.category];
  return (
    <p className={`${monoFont} flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] uppercase tracking-[0.14em]`}>
      <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: colour }} />
      <span style={{ color: colour }}>{article.category}</span>
      <span aria-hidden="true" className="text-[#F5F8FA]/30">/</span>
      <time dateTime={article.publishDate} className="text-[#F5F8FA]/60">
        {formatDate(article.publishDate)}
      </time>
      <span aria-hidden="true" className="text-[#F5F8FA]/30">/</span>
      <span className="text-[#F5F8FA]/60">{readingMinutes(article.body)} min read</span>
      {article.isSample && (
        <span className="ml-1">
          <SampleBadge />
        </span>
      )}
    </p>
  );
}

function Headline({ article, className }: { article: Article; className: string }) {
  return (
    <h3 className={`${displayFont} font-semibold text-white ${className}`}>
      <Link
        href={`/editorial/${article.slug}`}
        className={`rounded-sm after:absolute after:inset-0 after:z-10 after:content-[''] ${focusRing}`}
      >
        <span className="ed-draw">{article.title}</span>
      </Link>
    </h3>
  );
}

/** Round arrow button that fills with the category colour on hover. */
function ArrowDisc({ colour }: { colour: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-11 shrink-0 place-items-center rounded-full border border-white/15 text-[#F5F8FA]/70 transition-all duration-500 group-hover:rotate-45 group-hover:border-transparent group-hover:text-[#0D131C] group-hover:[background:var(--disc)]"
      style={{ "--disc": colour } as CSSProperties}
    >
      <ArrowUpRight className="size-4" />
    </span>
  );
}

function Byline({ article }: { article: Article }) {
  return (
    <p className="text-sm text-[#F5F8FA]/70">
      <span className="text-[#F5F8FA]/45">By </span>
      {article.author}
    </p>
  );
}

export function LeadStory({ article }: { article: Article }) {
  const colour = CATEGORY_COLOURS[article.category];
  return (
    <article className="group relative grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
      <div className="relative lg:col-span-7">
        <div className="overflow-hidden rounded-[28px] border border-white/10 transition-transform duration-700 group-hover:-translate-y-1">
          <ArticleCover article={article} className="aspect-[4/3] transition-transform duration-700 group-hover:scale-[1.03]" />
        </div>
        <span
          className={`${monoFont} absolute left-5 top-5 rounded-full border border-white/15 bg-[#0D131C]/70 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F8FA]/85 backdrop-blur-md`}
        >
          Lead story
        </span>
      </div>

      <div className="lg:col-span-5">
        <p aria-hidden="true" className={`${displayFont} mb-4 text-7xl font-semibold leading-none text-transparent [-webkit-text-stroke:1px_rgba(245,248,250,0.35)]`}>
          01
        </p>
        <Meta article={article} />
        <Headline article={article} className="mt-4 text-4xl leading-[1.04] sm:text-5xl xl:text-[3.6rem]" />
        <p className="mt-6 text-lg leading-relaxed text-[#F5F8FA]/70 first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-[family-name:var(--font-editorial-display)] first-letter:text-6xl first-letter:font-semibold first-letter:leading-[0.8] first-letter:text-[var(--drop)]" style={{ "--drop": colour } as CSSProperties}>
          {article.body[0]}
        </p>
        <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
          <Byline article={article} />
          <ArrowDisc colour={colour} />
        </div>
      </div>
    </article>
  );
}

export function FeatureCard({ article, number }: { article: Article; number: number }) {
  const colour = CATEGORY_COLOURS[article.category];
  return (
    <article className="ed-reveal group relative flex flex-col">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 transition-transform duration-500 group-hover:-translate-y-1.5">
        <ArticleCover article={article} className="aspect-[16/10] transition-transform duration-700 group-hover:scale-[1.04]" />
        <span
          aria-hidden="true"
          className={`${displayFont} absolute bottom-3 left-5 text-6xl font-semibold leading-none text-white/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]`}
        >
          {pad2(number)}
        </span>
      </div>
      <div className="flex flex-1 flex-col pt-6">
        <Meta article={article} />
        <Headline article={article} className="mt-3 text-3xl leading-tight" />
        <p className="mt-3 line-clamp-2 text-[15px] leading-relaxed text-[#F5F8FA]/65">{article.body[0]}</p>
        <div className="mt-auto flex items-center justify-between gap-4 pt-6">
          <Byline article={article} />
          <ArrowDisc colour={colour} />
        </div>
      </div>
    </article>
  );
}

export function IndexRow({ article, number }: { article: Article; number: number }) {
  const colour = CATEGORY_COLOURS[article.category];
  return (
    <li className="ed-reveal group relative border-t border-white/10 last:border-b">
      {/* Hover wash that sweeps in from the left */}
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left scale-x-0 bg-white/[0.03] transition-transform duration-500 ease-out group-hover:scale-x-100"
      />
      <div className="relative grid grid-cols-[3rem_1fr_auto] items-center gap-4 py-6 sm:grid-cols-[4.5rem_1fr_9rem_auto] sm:gap-8 sm:px-2">
        <span
          aria-hidden="true"
          className={`${displayFont} text-4xl font-semibold text-[#F5F8FA]/25 transition-colors duration-500 group-hover:text-[var(--num)] sm:text-5xl`}
          style={{ "--num": colour } as CSSProperties}
        >
          {pad2(number)}
        </span>
        <div className="min-w-0 transition-transform duration-500 group-hover:translate-x-2">
          <Meta article={article} />
          <Headline article={article} className="mt-2 text-2xl leading-snug sm:text-[1.9rem]" />
        </div>
        <div className="hidden overflow-hidden rounded-xl border border-white/10 opacity-50 grayscale transition-all duration-500 group-hover:opacity-100 group-hover:grayscale-0 sm:block">
          <ArticleCover article={article} className="aspect-[4/3]" />
        </div>
        <ArrowDisc colour={colour} />
      </div>
    </li>
  );
}
