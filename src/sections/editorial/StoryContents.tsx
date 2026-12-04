"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Article } from "./types";
import { formatDate } from "./format";
import { ArticleCover } from "./Covers";
import { pad2 } from "./art";
import { CATEGORY_COLOURS, displayFont, focusRing, monoFont } from "./styles";

/**
 * A newspaper-style contents list. With a mouse, hovering a headline brings
 * its photo up beside the pointer; the photo trails the pointer and leans in
 * the direction it moves. On touch screens a small thumbnail shows instead.
 */
export function StoryContents({ articles }: { articles: Article[] }) {
  const follower = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  // The follower is rendered into <body>: an animated ancestor would otherwise
  // become its containing block and break position: fixed.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Smoothly trail the pointer (writes CSS variables; no React re-renders).
  useEffect(() => {
    if (!mounted) return;
    const el = follower.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = { ...target };
    let frame = 0;
    const tick = () => {
      const k = reduce ? 1 : 0.14;
      const dx = target.x - pos.x;
      pos.x += dx * k;
      pos.y += (target.y - pos.y) * k;
      el.style.setProperty("--ed-fx", `${pos.x.toFixed(1)}px`);
      el.style.setProperty("--ed-fy", `${pos.y.toFixed(1)}px`);
      el.style.setProperty(
        "--ed-fr",
        `${reduce ? 0 : Math.max(-8, Math.min(8, dx * 0.08)).toFixed(2)}deg`,
      );
      frame =
        Math.abs(dx) > 0.3 || Math.abs(target.y - pos.y) > 0.3
          ? requestAnimationFrame(tick)
          : 0;
    };
    const onMove = (event: PointerEvent) => {
      target.x = event.clientX + 170;
      target.y = event.clientY;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [mounted]);

  return (
    <div>
      <ol className="group/list" onPointerLeave={() => setHovered(null)}>
        {articles.map((article, i) => {
          const colour = CATEGORY_COLOURS[article.category];
          return (
            <li
              key={article.slug}
              onPointerEnter={(event) =>
                event.pointerType === "mouse" && setHovered(article.slug)
              }
              className="group relative border-t border-white/10 transition-opacity duration-500 last:border-b group-hover/list:opacity-35 hover:!opacity-100"
            >
              <div className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-6 sm:grid-cols-[4rem_1fr_auto] sm:gap-8 sm:py-8">
                <span className={`${monoFont} text-xs text-[#F5F8FA]/40`}>
                  {pad2(i + 1)}
                </span>
                <div className="min-w-0">
                  <h3
                    className={`${displayFont} text-3xl font-semibold leading-[1.05] text-white transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:translate-x-3 sm:text-5xl`}
                  >
                    <Link
                      href={`/editorial/${article.slug}`}
                      className={`rounded-sm after:absolute after:inset-0 after:content-[''] ${focusRing}`}
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p
                    className={`${monoFont} mt-3 flex flex-wrap gap-x-2 text-[10px] uppercase tracking-[0.16em]`}
                  >
                    <span style={{ color: colour }}>{article.category}</span>
                    <span aria-hidden="true" className="text-[#F5F8FA]/25">
                      /
                    </span>
                    <span className="text-[#F5F8FA]/50">{article.author}</span>
                    <span aria-hidden="true" className="text-[#F5F8FA]/25">
                      /
                    </span>
                    <time
                      dateTime={article.publishDate}
                      className="text-[#F5F8FA]/50"
                    >
                      {formatDate(article.publishDate)}
                    </time>
                  </p>
                </div>
                {/* Touch screens: a small thumbnail instead of the hover photo */}
                <ArticleCover
                  article={article}
                  className="aspect-square w-16 rounded-md [@media(pointer:fine)]:hidden"
                  sizes="64px"
                />
              </div>
            </li>
          );
        })}
      </ol>

      {/* The photo that follows the pointer */}
      {mounted &&
        createPortal(
          <div
            ref={follower}
            aria-hidden="true"
            data-on={hovered ? "" : undefined}
            className="ed-follow hidden h-[300px] w-[240px] overflow-hidden rounded-[4px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] [@media(pointer:fine)]:block"
          >
            {articles.map((article) => (
              <div
                key={article.slug}
                className={`absolute inset-0 transition-[opacity,clip-path] duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] ${
                  hovered === article.slug
                    ? "opacity-100 [clip-path:inset(0)]"
                    : "opacity-0 [clip-path:inset(50%_0_50%_0)]"
                }`}
              >
                <ArticleCover
                  article={article}
                  className="absolute inset-0"
                  sizes="240px"
                />
              </div>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
