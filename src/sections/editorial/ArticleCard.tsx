"use client";

import Link from "next/link";
import { ViewTransition, useState, type CSSProperties } from "react";
import type { Article } from "./types";
import { formatDate } from "./format";
import { ArticleCover } from "./Covers";
import { SampleBadge } from "./SampleBadge";
import { coverTransitionName, pad2 } from "./art";
import { CATEGORY_COLOURS, displayFont, focusRing, monoFont } from "./styles";

/**
 * One story in the sideways gallery: big number, bold italic title, a tilted
 * portrait photo with a round "read" button over its corner, and hashtags.
 * The photo is wrapped in a <ViewTransition>; clicking expands it into the
 * full-screen cover of the article page. Only the clicked card gets the shared
 * name, so the other cards don't fly into the article page's related list.
 */
export function GalleryCard({ article, number, index = 0 }: { article: Article; number: number; index?: number }) {
  const colour = CATEGORY_COLOURS[article.category];
  const [chosen, setChosen] = useState(false);
  const tilt = index % 2 === 0 ? "-rotate-[1.6deg]" : "rotate-[1.4deg]";

  return (
    <article className={`group relative isolate w-[74vw] max-w-[330px] shrink-0 snap-start sm:w-[310px] ${index % 2 === 1 ? "lg:mt-20" : ""}`}>
      <div className="flex min-h-[7.5rem] items-end pb-2">
        <span
          aria-hidden="true"
          className={`${displayFont} absolute -top-2 right-0 -z-10 text-[6.5rem] font-bold italic leading-none text-white/[0.06] transition-colors duration-500 group-hover:text-white/[0.12]`}
        >
          {pad2(number)}
        </span>
        <h3 className={`${displayFont} text-[2rem] font-bold italic leading-[1.02] text-[#F3EEE6]`}>
          <Link
            href={`/editorial/${article.slug}`}
            // Fetch the whole article ahead of time so its cover is ready the
            // moment it opens; that is what lets the photo morph into it.
            prefetch
            onClick={() => setChosen(true)}
            draggable={false}
            className={`rounded-sm after:absolute after:inset-0 after:z-20 after:content-[''] ${focusRing}`}
          >
            <span className="ed-draw">{article.title}</span>
          </Link>
        </h3>
      </div>

      <div className={`relative mt-3 transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:rotate-0 ${tilt}`}>
        <ViewTransition name={chosen ? coverTransitionName(article.slug) : undefined} share="ed-morph" default="none">
          <div
            className="ed-unmask-gallery relative aspect-[3/4] overflow-hidden rounded-[3px] bg-[#0B1018] shadow-[0_30px_60px_-25px_rgba(0,0,0,0.9)]"
            style={{ "--ed-i": index } as CSSProperties}
          >
            <ArticleCover
              article={article}
              className="absolute inset-0"
              imgClassName="ed-parallax-x"
              sizes="(min-width: 640px) 330px, 74vw"
            />
            <div className="absolute inset-0 bg-[#0D131C]/10 transition-colors duration-500 group-hover:bg-transparent" />
          </div>
        </ViewTransition>
        {/* Round "read" button over the photo's lower-left corner */}
        <span
          aria-hidden="true"
          className="absolute -bottom-7 -left-5 z-10 grid size-[5.25rem] place-items-center rounded-full bg-[#D61A6A] text-sm font-medium text-white underline decoration-1 underline-offset-4 shadow-[0_10px_30px_-8px_rgba(214,26,106,0.7)] transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-110 group-hover:-rotate-12"
        >
          read
        </span>
      </div>

      <div className="mt-6 flex flex-wrap items-start justify-end gap-x-3 gap-y-1 pl-20 text-[13px] text-[#F5F8FA]/45">
        {article.tags.map((tag) => (
          <span key={tag}>#{tag}</span>
        ))}
      </div>
      <p className={`${monoFont} mt-4 flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.16em]`}>
        <span style={{ color: colour }}>{article.category}</span>
        <span aria-hidden="true" className="text-[#F5F8FA]/25">/</span>
        <time dateTime={article.publishDate} className="text-[#F5F8FA]/55">
          {formatDate(article.publishDate)}
        </time>
        {article.isSample && <SampleBadge />}
      </p>
    </article>
  );
}
