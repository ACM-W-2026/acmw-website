"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowLeft, Maximize, Minus, Plus, Search } from "lucide-react";
import type { Article } from "./types";
import { formatDate } from "./format";
import { ArticleClipping, PAPER_GRAIN } from "./ArticleClipping";
import { ScrollToTop } from "./ScrollToTop";
import { pad2, seeded, tornEdge } from "./art";
import { displayFont, focusRing, monoFont } from "./styles";

/*
 * Reading an article: the story as a big newspaper clipping on a cutting mat.
 * On large screens the clipping can be zoomed and moved like a real one under
 * a magnifying glass: click to zoom in (Shift-click to zoom out), drag to move,
 * scroll to move, Ctrl + scroll or the buttons to zoom, and the keyboard
 * (+, -, 0 and the arrows). On phones the clipping simply fills the width and
 * the page scrolls (pinch-zoom still works).
 */

const MAX = 3;
const MARGIN = 28;

type View = { s: number; x: number; y: number };

export function ClippingReader({ article, number, others }: { article: Article; number: number; others: { article: Article; number: number }[] }) {
  const desk = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const [desktop, setDesktop] = useState(false);
  const [view, setViewState] = useState<View>({ s: 1, x: 0, y: 0 });
  const [smooth, setSmooth] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [zoomOut, setZoomOut] = useState(false);
  const viewRef = useRef(view);
  const drag = useRef<{ x: number; y: number; vx: number; vy: number; moved: boolean } | null>(null);

  // Large screens get the zoomable desk; smaller ones read in the page flow.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => {
      setDesktop(mq.matches);
      viewRef.current = { s: 1, x: 0, y: 0 };
      setViewState(viewRef.current);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Sizes: the desk, and the clipping where it sits before any zoom or move.
  const metrics = () => {
    const d = desk.current;
    const p = paper.current;
    if (!d || !p) return null;
    return { dw: d.clientWidth, dh: d.clientHeight, pw: p.offsetWidth, ph: p.offsetHeight, bx: p.offsetLeft, by: (p.offsetParent as HTMLElement | null)?.offsetTop ?? 0 };
  };

  // Keep the clipping on the desk: centred when it fits, otherwise never
  // further than a small margin past an edge.
  const clampView = (v: View): View => {
    const m = metrics();
    if (!m) return v;
    const w = m.pw * v.s;
    const h = m.ph * v.s;
    const X = w + 2 * MARGIN <= m.dw ? (m.dw - w) / 2 : Math.min(MARGIN, Math.max(m.dw - w - MARGIN, m.bx + v.x));
    const Y = h + 2 * MARGIN <= m.dh ? (m.dh - h) / 2 : Math.min(MARGIN, Math.max(m.dh - h - MARGIN, m.by + v.y));
    return { s: v.s, x: X - m.bx, y: Y - m.by };
  };

  const setView = (v: View, animated: boolean) => {
    setSmooth(animated && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    viewRef.current = clampView(v);
    setViewState(viewRef.current);
  };

  const fitPageScale = () => {
    const m = metrics();
    return m ? Math.min(1, (m.dh - 2 * MARGIN) / m.ph, (m.dw - 2 * MARGIN) / m.pw) : 1;
  };
  const minScale = () => Math.min(0.35, fitPageScale());

  /** Zoom by a factor, keeping the point (px, py) on the desk still. */
  const zoomAt = (factor: number, px?: number, py?: number, animated = true) => {
    const m = metrics();
    if (!m) return;
    const v = viewRef.current;
    const s = Math.min(MAX, Math.max(minScale(), v.s * factor));
    const cx = px ?? m.dw / 2;
    const cy = py ?? m.dh / 2;
    const X = cx - (cx - (m.bx + v.x)) * (s / v.s);
    const Y = cy - (cy - (m.by + v.y)) * (s / v.s);
    setView({ s, x: X - m.bx, y: Y - m.by }, animated);
  };
  const fitWidth = () => setView({ s: 1, x: 0, y: 0 }, true);
  const fitPage = () => setView({ s: fitPageScale(), x: 0, y: 0 }, true);
  const panBy = (dx: number, dy: number, animated = false) => {
    const v = viewRef.current;
    setView({ s: v.s, x: v.x + dx, y: v.y + dy }, animated);
  };

  // Re-clamp when the window or the clipping changes size.
  useLayoutEffect(() => {
    if (!desktop) return;
    const ro = new ResizeObserver(() => {
      viewRef.current = clampView(viewRef.current);
      setViewState(viewRef.current);
    });
    if (desk.current) ro.observe(desk.current);
    if (paper.current) ro.observe(paper.current);
    return () => ro.disconnect();
    // clampView only reads refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desktop]);

  // Scroll moves the clipping; Ctrl + scroll (and trackpad pinch) zooms.
  useEffect(() => {
    const el = desk.current;
    if (!el || !desktop) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      if (event.ctrlKey) zoomAt(Math.exp(-event.deltaY * 0.004), event.clientX - rect.left, event.clientY - rect.top, false);
      else panBy(-event.deltaX, -event.deltaY);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });

  // Hold Shift to get the zoom-out glass.
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => setZoomOut(event.shiftKey || event.altKey);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };
  }, []);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!desktop || event.button !== 0) return;
    const v = viewRef.current;
    drag.current = { x: event.clientX, y: event.clientY, vx: v.x, vy: v.y, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = event.clientX - d.x;
    const dy = event.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) > 4) {
      d.moved = true;
      setDragging(true);
    }
    if (d.moved) setView({ s: viewRef.current.s, x: d.vx + dx, y: d.vy + dy }, false);
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d || d.moved) return;
    // A click: zoom in where you clicked (Shift or Alt: zoom out)
    const rect = event.currentTarget.getBoundingClientRect();
    const out = event.shiftKey || event.altKey || viewRef.current.s >= MAX - 0.01;
    zoomAt(out ? 1 / 1.75 : 1.75, event.clientX - rect.left, event.clientY - rect.top);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!desktop) return;
    const m = metrics();
    const page = (m?.dh ?? 600) * 0.8;
    const actions: Record<string, () => void> = {
      "+": () => zoomAt(1.25),
      "=": () => zoomAt(1.25),
      "-": () => zoomAt(0.8),
      "0": fitWidth,
      ArrowUp: () => panBy(0, 80, true),
      ArrowDown: () => panBy(0, -80, true),
      ArrowLeft: () => panBy(80, 0, true),
      ArrowRight: () => panBy(-80, 0, true),
      PageUp: () => panBy(0, page, true),
      PageDown: () => panBy(0, -page, true),
      " ": () => panBy(0, event.shiftKey ? page : -page, true),
    };
    const action = actions[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };

  const atMax = view.s >= MAX - 0.01;
  const cursor = dragging ? "cursor-grabbing" : zoomOut || atMax ? "ed-loupe-out" : "ed-loupe-in";

  return (
    <div className="flex flex-col gap-3 lg:-mt-6 lg:h-[calc(100svh-5.5rem-1px)] lg:min-h-[560px] lg:pb-4 lg:max-[1399px]:h-[calc(100svh-9.1rem)]">
      <ScrollToTop />

      {/* Toolbar */}
      <div className="ed-in flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/editorial"
          className={`${monoFont} group inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-[11px] uppercase tracking-[0.14em] text-white/80 transition-colors hover:border-[#ED247A] hover:text-white ${focusRing}`}
        >
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
          Back to the Gazette
        </Link>
        <p className={`${monoFont} hidden text-[10px] uppercase tracking-[0.2em] text-white/45 md:block`}>
          The Chapter Chronicle · No. {pad2(number)} · {formatDate(article.publishDate)}
        </p>
        {desktop && (
          <div role="group" aria-label="Zoom" className="flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.03] p-1">
            <ToolButton label="Zoom out" onClick={() => zoomAt(0.8)}>
              <Minus className="size-4" />
            </ToolButton>
            <button
              type="button"
              onClick={fitWidth}
              title="Fit to width"
              className={`${monoFont} min-w-16 rounded-full px-2 py-2 text-center text-xs text-white/85 transition-colors hover:bg-white/10 ${focusRing}`}
            >
              {Math.round(view.s * 100)}%<span className="sr-only">, fit to width</span>
            </button>
            <ToolButton label="Zoom in" onClick={() => zoomAt(1.25)}>
              <Plus className="size-4" />
            </ToolButton>
            <span aria-hidden="true" className="mx-1 h-5 w-px bg-white/15" />
            <ToolButton label="See the whole clipping" onClick={fitPage}>
              <Maximize className="size-4" />
            </ToolButton>
          </div>
        )}
      </div>

      <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-[minmax(0,1fr)_220px]">
        {/* The cutting mat */}
        <div
          ref={desk}
          tabIndex={desktop ? 0 : undefined}
          role={desktop ? "region" : undefined}
          aria-label={desktop ? "Article clipping. Plus and minus zoom, arrow keys move, 0 fits it to the width." : undefined}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            drag.current = null;
            setDragging(false);
          }}
          onDragStart={(event) => event.preventDefault()}
          className={`ed-mat relative rounded-[24px] border border-white/10 py-8 lg:overflow-hidden lg:py-0 ${desktop ? `${cursor} touch-none select-none` : ""} ${focusRing}`}
        >
          <div className="ed-in lg:absolute lg:inset-x-0" style={{ top: MARGIN }}>
            <div
              ref={paper}
              className={`mx-auto w-[min(880px,calc(100%-2rem))] origin-top-left lg:w-[min(880px,calc(100%-4rem))] ${smooth ? "transition-transform duration-300 ease-out" : ""}`}
              style={desktop ? { transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` } : undefined}
            >
              <ArticleClipping article={article} number={number} />
            </div>
          </div>

          {desktop && (
            <p className={`${monoFont} pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-[#0D131C]/80 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-white/60 backdrop-blur`}>
              <Search className="size-3" aria-hidden="true" />
              Click to zoom · Shift-click out · Drag or scroll to move
            </p>
          )}
        </div>

        {/* More clippings */}
        {others.length > 0 && (
          <aside aria-labelledby="more-clippings" className="flex min-h-0 flex-col">
            <h2 id="more-clippings" className={`${monoFont} border-b border-white/10 pb-2 text-[11px] uppercase tracking-[0.2em] text-white/80`}>
              More clippings
            </h2>
            <ul className="mt-5 grid gap-6 sm:grid-cols-3 lg:grid-cols-1 lg:gap-7">
              {others.map(({ article: other, number: n }, i) => (
                <li key={other.slug}>
                  <MiniClipping article={other} number={n} tilt={i % 2 ? 2.5 : -2} />
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </div>
  );
}

function ToolButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid size-8 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white ${focusRing}`}
    >
      {children}
    </button>
  );
}

/** A small clipping linking to another story. */
function MiniClipping({ article, number, tilt }: { article: Article; number: number; tilt: number }) {
  const rand = seeded(article.slug);
  return (
    <Link
      href={`/editorial/${article.slug}`}
      prefetch
      className={`group block rounded ${focusRing}`}
      style={{ transform: `rotate(${tilt + (rand() - 0.5)}deg)` }}
    >
      <div className="relative transition-transform duration-300 [filter:drop-shadow(0_10px_12px_rgba(0,0,0,0.55))] group-hover:-translate-y-1 group-hover:rotate-[-1deg]">
        <div
          className="relative bg-[radial-gradient(ellipse_at_30%_20%,#f3ead6,#e3d4b5)] px-4 pb-4 pt-3 text-[#1f1b16]"
          style={{ clipPath: tornEdge(`${article.slug}-mini`) }}
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60 mix-blend-multiply" style={{ backgroundImage: PAPER_GRAIN }} />
          <p className="relative text-center font-[family-name:var(--font-editorial-blackletter)] text-lg leading-none">The Chronicle</p>
          <p className={`${monoFont} relative mt-1 flex justify-between border-y border-[#1f1b16]/60 py-0.5 text-[8px] uppercase tracking-[0.1em]`}>
            <span>No. {pad2(number)}</span>
            <span>{formatDate(article.publishDate)}</span>
          </p>
          <p className={`${monoFont} relative mt-2 text-[8px] font-semibold uppercase tracking-[0.18em] text-[#8E3F5E]`}>{article.category}</p>
          <p className={`${displayFont} relative mt-0.5 text-[16px] font-bold leading-[1.05]`}>{article.title}</p>
        </div>
        {/* Tape */}
        <div aria-hidden="true" className="absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-3 bg-[#f6f0de]/55 shadow-sm" />
      </div>
    </Link>
  );
}
