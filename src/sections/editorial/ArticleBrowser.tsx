"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { Article, ArticleCategory } from "./types";
import { GalleryCard } from "./ArticleCard";
import { StoryGallery } from "./StoryGallery";
import { StoryContents } from "./StoryContents";
import { pad2 } from "./art";
import { CATEGORY_COLOURS, displayFont, focusRing, monoFont } from "./styles";

const FILTERS: Array<"All" | ArticleCategory> = ["All", "Editorial", "Blog", "Chapter News"];
type Filter = (typeof FILTERS)[number];

// Every story, two ways: a sideways photo gallery and a contents list.
// The category filter applies to both. Filtering happens in the browser.
export function ArticleBrowser({ articles }: { articles: Article[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const visible = filter === "All" ? articles : articles.filter((a) => a.category === filter);

  const count = (option: Filter) =>
    option === "All" ? articles.length : articles.filter((a) => a.category === option).length;

  // Sliding highlight behind the active filter button.
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pill, setPill] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const place = () => {
      const el = buttons.current[filter];
      if (el) setPill({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [filter]);
  const activeColour = filter === "All" ? "#F5F8FA" : CATEGORY_COLOURS[filter];

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <h3 className={`${displayFont} text-4xl font-semibold text-white`}>All stories</h3>
        <div
          role="group"
          aria-label="Filter articles by category"
          className="relative inline-flex max-w-full flex-wrap gap-1 rounded-full border border-white/10 bg-white/[0.02] p-1"
        >
          {pill && (
            <span
              aria-hidden="true"
              className="absolute rounded-full border transition-all duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)]"
              style={{
                left: pill.left,
                top: pill.top,
                width: pill.width,
                height: pill.height,
                borderColor: `${activeColour}66`,
                background: `${activeColour}1f`,
              }}
            />
          )}
          {FILTERS.map((option) => {
            const active = option === filter;
            return (
              <button
                key={option}
                ref={(el) => {
                  buttons.current[option] = el;
                }}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(option)}
                className={`${monoFont} relative inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 ${focusRing} ${
                  active ? "text-white" : "text-[#F5F8FA]/55 hover:text-[#F5F8FA]"
                }`}
              >
                {option}
                <span className={active ? "text-[#F5F8FA]/70" : "text-[#F5F8FA]/30"}>{pad2(count(option))}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Announce result count changes to screen readers */}
      <p aria-live="polite" className="sr-only">
        {visible.length} {visible.length === 1 ? "article" : "articles"} shown
      </p>

      {visible.length === 0 ? (
        <p className="text-[#F5F8FA]/60">No articles in this category yet.</p>
      ) : (
        // Re-keyed per filter so the new set fades in.
        <div key={filter} className="ed-in">
          <StoryGallery label={`${filter === "All" ? "All" : filter} stories`}>
            {visible.map((article, i) => (
              <GalleryCard key={article.slug} article={article} number={i + 1} index={i} />
            ))}
          </StoryGallery>

          <section aria-labelledby="contents-heading" className="mt-28">
            <h3
              id="contents-heading"
              className={`${displayFont} mb-2 flex items-baseline gap-4 text-4xl font-semibold text-white`}
            >
              Contents
              <span aria-hidden="true" className="h-px flex-1 translate-y-[-0.3em] bg-white/10" />
              <span className={`${monoFont} text-xs font-normal text-[#F5F8FA]/45`}>{pad2(visible.length)}</span>
            </h3>
            <p className="mb-8 text-sm text-[#F5F8FA]/55">Every story at a glance. Hover a headline to see its photo.</p>
            <StoryContents articles={visible} />
          </section>
        </div>
      )}
    </div>
  );
}
