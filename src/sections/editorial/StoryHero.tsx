"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Article } from "./types";
import { formatDate, paragraphsOf, readingMinutes } from "./format";
import { ArticleCover } from "./Covers";
import { pad2 } from "./art";
import { CATEGORY_COLOURS, displayFont, focusRing, monoFont } from "./styles";

/**
 * Cinematic featured stories: photos crossfade with a slow zoom while the
 * headline changes. Each story's progress bar advances the slideshow when it
 * fills (CSS animation), so hovering or focusing the hero pauses it, and with
 * reduced motion it never moves on by itself; the numbered tabs switch story.
 */
export function StoryHero({ stories }: { stories: Article[] }) {
  const [active, setActive] = useState(0);
  if (stories.length === 0) return null;
  const story = stories[active];
  const colour = CATEGORY_COLOURS[story.category];
  const next = () => setActive((i) => (i + 1) % stories.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured stories"
      className="ed-hero ed-unmask-load relative isolate h-[min(82vh,760px)] min-h-[620px] sm:min-h-[560px] overflow-hidden rounded-[28px] border border-white/10 bg-[#0B1018]"
    >
      {/* Photos, stacked; the active one fades in and slowly zooms out */}
      <div aria-hidden="true" className="ed-parallax-y absolute inset-0">
        {stories.map((item, i) => (
          <div
            key={item.slug}
            className={`absolute inset-0 transition-opacity duration-[1600ms] ease-in-out ${i === active ? "opacity-100" : "opacity-0"}`}
          >
            <div className="ed-kenburns absolute inset-0" data-active={i === active ? "" : undefined}>
              <ArticleCover article={item} className="absolute inset-0" sizes="(min-width: 1280px) 1240px, 100vw" priority={i === 0} />
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B1018] via-[#0B1018]/55 to-[#0B1018]/10" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B1018]/80 via-transparent to-transparent" />

      <div className="absolute inset-x-0 bottom-0 grid grid-cols-[minmax(0,1fr)] gap-8 p-6 sm:gap-10 sm:p-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end lg:p-14">
        {/* Re-keyed so the text rises in with each new story */}
        <div key={story.slug} className="ed-in max-w-3xl">
          <p className={`${monoFont} flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.18em]`}>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-white backdrop-blur-md">Featured</span>
            <span style={{ color: colour }}>{story.category}</span>
            <span aria-hidden="true" className="text-white/40">/</span>
            <span className="text-white/70">
              {formatDate(story.publishDate)} · {readingMinutes(story.body)} min read
            </span>
          </p>
          <h3 className={`${displayFont} mt-5 text-4xl font-semibold leading-[0.98] text-white sm:text-6xl xl:text-7xl`}>
            <Link href={`/editorial/${story.slug}`} className={`rounded-sm ${focusRing}`}>
              {story.title}
            </Link>
          </h3>
          <p className="mt-5 line-clamp-2 max-w-xl text-lg leading-relaxed text-white/75">{paragraphsOf(story.body)[0]}</p>
          <Link
            href={`/editorial/${story.slug}`}
            tabIndex={-1}
            aria-hidden="true"
            className="group mt-7 inline-flex min-h-12 items-center gap-3 rounded-full bg-white pl-6 pr-2 text-sm font-semibold text-[#0D131C] transition-colors hover:bg-[#F3E3EA]"
          >
            Read the story
            <span className="grid size-8 place-items-center rounded-full bg-[#0D131C] text-white transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="size-4" />
            </span>
          </Link>
        </div>

        {/* Story tabs with progress bars */}
        <ol className="grid min-w-0 gap-1">
          {stories.map((item, i) => {
            const on = i === active;
            return (
              <li key={item.slug}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-current={on ? "true" : undefined}
                  aria-label={`Show featured story ${i + 1}: ${item.title}`}
                  className={`group grid w-full grid-cols-[2rem_1fr] items-baseline gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-white/5 ${focusRing}`}
                >
                  <span className={`${monoFont} text-xs ${on ? "text-white" : "text-white/40"}`}>{pad2(i + 1)}</span>
                  <span className="min-w-0">
                    <span className={`block truncate text-sm transition-colors ${on ? "text-white" : "text-white/50 group-hover:text-white/80"}`}>
                      {item.title}
                    </span>
                    <span className="mt-2 block h-0.5 overflow-hidden rounded bg-white/15">
                      <span
                        className="ed-fill block h-full bg-[#ED247A]"
                        data-active={on ? "" : undefined}
                        onAnimationEnd={on ? next : undefined}
                      />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
