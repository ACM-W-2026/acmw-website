"use client";

import Link from "next/link";
import { useState, ViewTransition } from "react";
import { ArrowUpRight, CalendarDays, Scissors, Search } from "lucide-react";
import type { Article } from "./types";
import { formatDate } from "./format";
import { ArticleCover } from "./Covers";
import { coverTransitionName, pad2 } from "./art";
import { CATEGORY_COLOURS, displayFont, focusRing, monoFont } from "./styles";

/*
 * The sidebar of stories: the newest one as a featured card, the rest as
 * compact rows. Hovering a story draws a dashed "cut here" line with a pair of
 * scissors around it, because opening it shows the story as a newspaper
 * clipping. The clicked story's photo grows into the clipping's photo.
 * On shorter screens the extras (featured photo, summary, hint) step aside so
 * every story still fits without scrolling.
 */
export function InFocus({ articles }: { articles: Article[] }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [featured, ...rest] = articles;

  const photo = (article: Article, className: string) => (
    <ViewTransition name={chosen === article.slug ? coverTransitionName(article.slug) : undefined} share="ed-morph" default="none">
      <div className={`relative overflow-hidden ${className}`}>
        <ArticleCover
          article={article}
          className="absolute inset-0"
          sizes="300px"
          imgClassName="grayscale-[0.6] transition-[filter,transform] duration-700 group-hover:scale-105 group-hover:grayscale-0"
        />
        {/* Rose duotone wash that lifts on hover */}
        <div aria-hidden="true" className="absolute inset-0 bg-[#ED247A]/25 mix-blend-multiply transition-opacity duration-500 group-hover:opacity-0" />
      </div>
    </ViewTransition>
  );

  // A dashed cut line and scissors that appear on hover and focus.
  const cutLine = (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute -inset-1.5 rounded-[18px] border border-dashed border-[#F3A0C4]/0 transition-colors duration-300 group-hover:border-[#F3A0C4]/70 group-focus-within:border-[#F3A0C4]/70" />
      <Scissors
        aria-hidden="true"
        className="pointer-events-none absolute -left-2.5 -top-3 size-4 -rotate-12 text-[#F3A0C4] opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-x-3 group-hover:opacity-100 group-focus-within:opacity-100"
      />
    </>
  );

  const meta = (article: Article) => (
    <span className={`${monoFont} flex items-center gap-1.5 text-[10px] text-white/50`}>
      <CalendarDays className="size-3" aria-hidden="true" />
      <time dateTime={article.publishDate}>{formatDate(article.publishDate)}</time>
    </span>
  );

  return (
    <section aria-labelledby="focus-heading" className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2">
        <h2 id="focus-heading" className={`${monoFont} flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-white/85`}>
          <span aria-hidden="true" className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#ED247A]/70 motion-reduce:hidden" />
            <span className="relative size-2 rounded-full bg-[#ED247A]" />
          </span>
          In focus
        </h2>
        <span className={`${monoFont} text-[10px] uppercase tracking-[0.16em] text-white/40`}>{pad2(articles.length)} stories</span>
      </div>

      <ol className="mt-3 flex min-h-0 flex-1 flex-col gap-3 [@media(max-height:820px)]:gap-2">
        {featured && (
          <li className="group relative shrink-0">
            {cutLine}
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-[border-color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:border-white/20">
              {photo(featured, "h-24 [@media(max-height:960px)]:h-20 [@media(max-height:820px)]:hidden")}
              <div className="px-4 py-3">
                <p className={`${monoFont} text-[10px] uppercase tracking-[0.18em]`} style={{ color: CATEGORY_COLOURS[featured.category] }}>
                  {featured.category}
                </p>
                <h3 className={`${displayFont} mt-1 text-xl font-semibold leading-tight text-white`}>
                  <Link
                    href={`/editorial/${featured.slug}`}
                    prefetch
                    onClick={() => setChosen(featured.slug)}
                    className={`rounded after:absolute after:inset-0 after:z-10 after:content-[''] ${focusRing}`}
                  >
                    {featured.title}
                  </Link>
                </h3>
                {featured.standfirst && (
                  <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-white/60 [@media(max-height:960px)]:hidden">{featured.standfirst}</p>
                )}
                <div className="mt-2 flex items-center justify-between">
                  {meta(featured)}
                  <ArrowUpRight className="size-4 text-[#ED247A] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </div>
            </div>
          </li>
        )}

        {rest.map((article, i) => (
          <li key={article.slug} className="group relative shrink-0">
            {cutLine}
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-2 transition-[border-color,transform] [@media(max-height:820px)]:p-1.5 duration-300 group-hover:-translate-y-0.5 group-hover:border-white/20">
              {photo(article, "size-14 shrink-0 rounded-xl [@media(max-height:820px)]:size-11")}
              <div className="min-w-0 flex-1">
                <p className={`${monoFont} flex items-center gap-2 text-[9px] uppercase tracking-[0.18em]`}>
                  <span className="text-white/35">{pad2(i + 2)}</span>
                  <span style={{ color: CATEGORY_COLOURS[article.category] }}>{article.category}</span>
                </p>
                <h3 className={`${displayFont} mt-0.5 line-clamp-2 text-[15px] font-semibold leading-tight text-white`}>
                  <Link
                    href={`/editorial/${article.slug}`}
                    prefetch
                    onClick={() => setChosen(article.slug)}
                    className={`rounded after:absolute after:inset-0 after:z-10 after:content-[''] ${focusRing}`}
                  >
                    {article.title}
                  </Link>
                </h3>
                <div className="mt-1 [@media(max-height:820px)]:hidden">{meta(article)}</div>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <p className={`${monoFont} mt-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-white/40 [@media(max-height:820px)]:hidden`}>
        <Search className="size-3" aria-hidden="true" />
        Opens as a clipping you can zoom
      </p>
    </section>
  );
}
