"use client";

import { useState } from "react";
import type { Article, ArticleCategory } from "./types";
import { ArticleCard } from "./ArticleCard";
import { CATEGORY_COLOURS, focusRing, monoFont } from "./styles";

const FILTERS: Array<"All" | ArticleCategory> = ["All", "Editorial", "Blog", "Chapter News"];

// Article list with a category filter. Filtering happens in the browser;
// the newest article in the current view is shown large.
export function ArticleBrowser({ articles }: { articles: Article[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const visible = filter === "All" ? articles : articles.filter((a) => a.category === filter);
  const [lead, ...rest] = visible;

  return (
    <div>
      <div role="group" aria-label="Filter articles by category" className="flex flex-wrap gap-2">
        {FILTERS.map((option) => {
          const active = option === filter;
          const colour = option === "All" ? "#F5F8FA" : CATEGORY_COLOURS[option];
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(option)}
              className={`${monoFont} min-h-[40px] rounded-full border px-4 text-xs font-semibold uppercase tracking-wider transition-colors ${focusRing} ${
                active ? "bg-white/10" : "border-white/10 text-[#F5F8FA]/60 hover:text-[#F5F8FA]"
              }`}
              style={active ? { borderColor: colour, color: colour } : undefined}
            >
              {option}
            </button>
          );
        })}
      </div>

      {/* Announce result count changes to screen readers */}
      <p aria-live="polite" className="sr-only">
        {visible.length} {visible.length === 1 ? "article" : "articles"} shown
      </p>

      {visible.length === 0 ? (
        <p className="mt-8 text-[#F5F8FA]/60">No articles in this category yet.</p>
      ) : (
        <div className="mt-8 space-y-6">
          <ArticleCard article={lead} large />
          {rest.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {rest.map((article) => (
                <ArticleCard key={article.slug} article={article} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
