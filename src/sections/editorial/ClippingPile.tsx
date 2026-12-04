"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Article } from "./types";
import { formatDate, paragraphsOf } from "./format";
import { pad2, seeded, tornEdge } from "./art";
import { displayFont, focusRing, monoFont } from "./styles";

/*
 * The articles as a pile of newspaper clippings. The top clipping links to
 * the story; the arrows toss it to the bottom of the pile (or bring the last
 * one back) so every story is a click away without the page scrolling.
 */

const TOSS_MS = 420;

export function ClippingPile({ articles }: { articles: Article[] }) {
  const [top, setTop] = useState(0);
  const [tossing, setTossing] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const n = articles.length;
  if (n === 0) return null;

  const turn = (dir: 1 | -1) => {
    if (tossing !== null || n < 2) return;
    if (dir === -1) {
      setTop((top - 1 + n) % n);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setTop((top + 1) % n);
      return;
    }
    setTossing(top);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setTop((top + 1) % n);
      setTossing(null);
    }, TOSS_MS);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* The pile */}
      <div className="relative h-[460px] min-h-0 [container-type:size] lg:h-auto lg:flex-1">
        {articles.map((article, i) => {
          const depth = (i - top + n) % n;
          const tossed = tossing === i;
          const rand = seeded(article.slug);
          // The top clipping sits almost straight; the ones under it fan out to alternate sides.
          const tilt = depth === 0 ? (rand() - 0.5) * 3 : (i % 2 ? 1 : -1) * (2.5 + depth * 2 + rand() * 1.5);
          const transform = tossed
            ? "translate(calc(-50% + 75%), calc(-50% - 6%)) rotate(16deg) scale(0.96)"
            : `translate(calc(-50% + ${depth * (i % 2 ? 9 : -9)}px), calc(-50% + ${depth * 7}px)) rotate(${tilt}deg) scale(${1 - depth * 0.035})`;
          return (
            <div
              key={article.slug}
              aria-hidden={depth !== 0}
              inert={depth !== 0}
              className="absolute left-1/2 top-1/2 aspect-[39/50] w-[min(calc(100cqw-24px),calc((100cqh-36px)*0.78))] transition-[transform,opacity] duration-[420ms] ease-[cubic-bezier(0.3,0.7,0.3,1)] motion-reduce:transition-none"
              style={{ transform, zIndex: tossed ? n + 1 : n - depth, opacity: tossed ? 0 : depth > 2 ? 0 : 1 }}
            >
              <Link
                href={`/editorial/${article.slug}`}
                prefetch
                className={`group block h-full w-full rounded-sm ${focusRing}`}
              >
                <Clipping article={article} number={n - i} />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="mt-3 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="Previous clipping"
          onClick={() => turn(-1)}
          className={`grid size-10 shrink-0 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-[#C96C8E] hover:text-[#C96C8E] ${focusRing}`}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <p className={`${monoFont} text-center text-[10px] uppercase tracking-[0.18em] text-white/55`} aria-live="polite">
          Clipping {pad2(top + 1)} / {pad2(n)}
          <span className="sr-only">: {articles[top].title}</span>
        </p>
        <button
          type="button"
          aria-label="Next clipping"
          onClick={() => turn(1)}
          className={`grid size-10 shrink-0 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-[#C96C8E] hover:text-[#C96C8E] ${focusRing}`}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

// Fine paper grain (an SVG noise texture).
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.27 0 0 0 0 0.15 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/** One story printed as a torn-out newspaper clipping, held on with tape. */
function Clipping({ article, number }: { article: Article; number: number }) {
  const lead = paragraphsOf(article.body)[0] ?? "";
  return (
    <div className="relative h-full w-full transition-transform duration-500 [filter:drop-shadow(0_16px_18px_rgba(0,0,0,0.6))] group-hover:-translate-y-1.5 group-hover:rotate-[0.6deg]">
      <div
        className="relative h-full w-full overflow-hidden bg-[radial-gradient(ellipse_at_30%_20%,#f3ead6,#e6d8bb_55%,#cfbb93)] px-[7cqw] pt-[7cqw] text-[#1f1b16] [container-type:inline-size]"
        style={{ clipPath: tornEdge(article.slug) }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60 mix-blend-multiply" style={{ backgroundImage: GRAIN }} />
        {/* A fold across the middle */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[47%] h-[2px] bg-[linear-gradient(180deg,rgba(0,0,0,0.12),rgba(255,255,255,0.35))]" />

        <p className="text-center font-[family-name:var(--font-editorial-blackletter)] text-[11cqw] leading-none">The Chapter Chronicle</p>
        <div className={`${monoFont} mt-[2.5cqw] flex justify-between border-y border-[#1f1b16]/70 py-[1.2cqw] text-[2.7cqw] font-semibold uppercase tracking-[0.08em]`}>
          <span>Vol. 01 · No. {pad2(number)}</span>
          <time dateTime={article.publishDate}>{formatDate(article.publishDate)}</time>
        </div>
        <p className={`${monoFont} mt-[3.5cqw] text-[2.8cqw] font-semibold uppercase tracking-[0.16em] text-[#8E3F5E]`}>{article.category}</p>
        <p className={`${displayFont} mt-[1cqw] line-clamp-3 text-[8.4cqw] font-bold leading-[0.98]`}>{article.title}</p>
        {article.standfirst && (
          <p className={`${displayFont} mt-[2.5cqw] line-clamp-2 text-[4.6cqw] italic leading-[1.2] text-[#1f1b16]/85`}>{article.standfirst}</p>
        )}
        <div className="mt-[3.5cqw] grid grid-cols-[1fr_1.05fr] gap-[3.5cqw]">
          <p className={`${displayFont} line-clamp-[9] text-justify text-[3.7cqw] leading-[1.28] text-[#1f1b16]/90 [hyphens:auto]`}>{lead}</p>
          {article.cover && (
            <div className="relative aspect-[4/5] overflow-hidden bg-[#cbb894]">
              <Image
                src={article.cover.src}
                alt=""
                fill
                sizes="160px"
                className="object-cover [filter:grayscale(1)_sepia(0.35)_contrast(1.15)_brightness(1.02)]"
                style={article.cover.position ? { objectPosition: article.cover.position } : undefined}
              />
              {/* Printed halftone dots */}
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-40 mix-blend-multiply"
                style={{ backgroundImage: "radial-gradient(rgba(40,30,20,0.55) 30%, transparent 32%)", backgroundSize: "3px 3px" } as CSSProperties}
              />
            </div>
          )}
        </div>
        <p className={`${monoFont} absolute bottom-[5cqw] right-[7cqw] text-[2.8cqw] font-semibold uppercase tracking-[0.14em] text-[#8E3F5E] transition-transform group-hover:translate-x-1`}>
          Read the story →
        </p>
      </div>
      {/* Tape */}
      <div aria-hidden="true" className="absolute -top-[2.5%] left-1/2 h-[7%] w-[34%] -translate-x-1/2 -rotate-[4deg] bg-[#f6f0de]/55 shadow-[0_1px_3px_rgba(0,0,0,0.25)] backdrop-blur-[1px]" />
    </div>
  );
}
