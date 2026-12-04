"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowLeft, Maximize, Minus, Plus, Search } from "lucide-react";
import type { Article } from "./types";
import { formatDate } from "./format";
import { ArticleClipping } from "./ArticleClipping";
import { ScrollToTop } from "./ScrollToTop";
import { pad2 } from "./art";
import { focusRing, monoFont } from "./styles";

/*
 * Reading an article: the selected story as one newspaper clipping, scaled so
 * the whole page fits on the screen. On large screens the pointer is a small
 * magnifying glass: click to zoom in on that spot, then drag the page around
 * with the hand. Double-click, Esc or the "fit" button shows the whole page
 * again. Keyboard: + and - zoom, the arrows move, 0 or Esc fits the page.
 * On phones the clipping is simply laid out in the page.
 */

// Widths the clipping can be laid out at. Wide, short screens use a wider
// layout, which is shorter, so it can be shown larger.
const PAGE_WIDTHS = [1200, 1350, 1500, 1650];
const GAP = 24; // space kept around the clipping
const MAX_SCALE = 2.5;

type View = { s: number; x: number; y: number };
type Fit = View & { width: number; height: number };

export function ClippingReader({ article, number }: { article: Article; number: number }) {
  const desk = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fit = useRef<Fit | null>(null);
  const zoomed = useRef<View | null>(null); // null: the whole page is shown
  const drag = useRef<{ px: number; py: number; x: number; y: number; moved: boolean } | null>(null);
  const clickedIn = useRef(0); // when a click last zoomed in
  const [desktop, setDesktop] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [percent, setPercent] = useState(100);
  const [dragging, setDragging] = useState(false);

  /** Writes the current view to the page. */
  const apply = (animated: boolean) => {
    const st = stage.current;
    const f = fit.current;
    if (!st || !f) return;
    const v = zoomed.current ?? f;
    const smooth = animated && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    st.style.transition = smooth ? "transform 380ms cubic-bezier(0.2, 0.7, 0.2, 1), opacity 500ms" : "opacity 500ms";
    st.style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.s})`;
    setPercent(Math.round(v.s * 100));
  };

  /** Keeps a zoomed page on the desk: centred if it fits, never dragged past an edge. */
  const clamp = (v: View): View => {
    const d = desk.current;
    const f = fit.current;
    if (!d || !f) return v;
    const w = f.width * v.s;
    const h = f.height * v.s;
    const axis = (pos: number, size: number, room: number) => (size <= room - 2 * GAP ? (room - size) / 2 : Math.min(GAP, Math.max(room - size - GAP, pos)));
    return { s: v.s, x: axis(v.x, w, d.clientWidth), y: axis(v.y, h, d.clientHeight) };
  };

  /** Zooms to scale s, keeping the desk point (px, py) still. */
  const zoomTo = (s: number, px?: number, py?: number, animated = true) => {
    const d = desk.current;
    const f = fit.current;
    if (!d || !f) return;
    const target = Math.min(MAX_SCALE, Math.max(f.s, s));
    if (target <= f.s * 1.01) {
      zoomed.current = null;
      setIsZoomed(false);
      apply(animated);
      return;
    }
    const cur = zoomed.current ?? f;
    const cx = px ?? d.clientWidth / 2;
    const cy = py ?? d.clientHeight / 2;
    const u = (cx - cur.x) / cur.s;
    const v = (cy - cur.y) / cur.s;
    zoomed.current = clamp({ s: target, x: cx - u * target, y: cy - v * target });
    setIsZoomed(true);
    apply(animated);
  };
  const showWhole = () => zoomTo(0);
  // A click zooms to a comfortable reading size.
  const readingScale = () => Math.max(1.1, (fit.current?.s ?? 1) * 2);

  // Fit the whole clipping on the desk (large screens only).
  useLayoutEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const d = desk.current;
    const st = stage.current;
    if (!d || !st) return;
    const layout = () => {
      if (!mq.matches) {
        fit.current = null;
        zoomed.current = null;
        setIsZoomed(false);
        st.style.transform = "";
        st.style.opacity = "";
        st.style.width = "";
        return;
      }
      // Pick the layout width that lets the whole clipping show largest.
      let best = { s: 0, width: PAGE_WIDTHS[0], height: 0 };
      for (const width of PAGE_WIDTHS) {
        st.style.width = `${width}px`;
        const height = st.offsetHeight;
        const s = Math.min((d.clientWidth - 2 * GAP) / width, (d.clientHeight - 2 * GAP) / height, 1.1);
        if (s > best.s * 1.02) best = { s, width, height };
      }
      const { s, width, height } = best;
      st.style.width = `${width}px`;
      fit.current = { s, width, height, x: (d.clientWidth - width * s) / 2, y: (d.clientHeight - height * s) / 2 };
      if (zoomed.current) zoomed.current = clamp({ ...zoomed.current, s: Math.max(zoomed.current.s, s) });
      apply(false);
      st.style.opacity = "1";
    };
    const onMedia = () => {
      setDesktop(mq.matches);
      layout();
    };
    onMedia();
    const ro = new ResizeObserver(layout);
    ro.observe(d);
    ro.observe(st);
    mq.addEventListener("change", onMedia);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", onMedia);
    };
  }, []);

  // Zoomed in, scrolling moves the page; Ctrl + scroll (and pinch) zooms.
  useEffect(() => {
    const d = desk.current;
    if (!d || !desktop) return;
    const onWheel = (event: WheelEvent) => {
      const rect = d.getBoundingClientRect();
      if (event.ctrlKey) {
        event.preventDefault();
        const s = (zoomed.current ?? fit.current)?.s ?? 1;
        zoomTo(s * Math.exp(-event.deltaY * 0.004), event.clientX - rect.left, event.clientY - rect.top, false);
      } else if (zoomed.current) {
        event.preventDefault();
        zoomed.current = clamp({ ...zoomed.current, x: zoomed.current.x - event.deltaX, y: zoomed.current.y - event.deltaY });
        apply(false);
      }
    };
    d.addEventListener("wheel", onWheel, { passive: false });
    return () => d.removeEventListener("wheel", onWheel);
    // the handlers only read refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desktop]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!fit.current || event.button !== 0) return;
    const v = zoomed.current ?? fit.current;
    drag.current = { px: event.clientX, py: event.clientY, x: v.x, y: v.y, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (zoomed.current) setDragging(true);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = event.clientX - d.px;
    const dy = event.clientY - d.py;
    if (!d.moved && Math.hypot(dx, dy) > 5) d.moved = true;
    if (d.moved && zoomed.current) {
      zoomed.current = clamp({ s: zoomed.current.s, x: d.x + dx, y: d.y + dy });
      apply(false);
    }
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    // A click on the whole page zooms in where you clicked.
    if (!d || d.moved || zoomed.current || !desk.current) return;
    const rect = desk.current.getBoundingClientRect();
    clickedIn.current = event.timeStamp;
    zoomTo(readingScale(), event.clientX - rect.left, event.clientY - rect.top);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!fit.current) return;
    const step = event.shiftKey ? 240 : 80;
    const pan = (dx: number, dy: number) => {
      if (!zoomed.current) return;
      zoomed.current = clamp({ ...zoomed.current, x: zoomed.current.x + dx, y: zoomed.current.y + dy });
      apply(true);
    };
    const s = (zoomed.current ?? fit.current).s;
    const actions: Record<string, () => void> = {
      "+": () => zoomTo(s * 1.3),
      "=": () => zoomTo(s * 1.3),
      "-": () => zoomTo(s / 1.3),
      "0": showWhole,
      Escape: showWhole,
      Enter: () => (zoomed.current ? showWhole() : zoomTo(readingScale())),
      ArrowUp: () => pan(0, step),
      ArrowDown: () => pan(0, -step),
      ArrowLeft: () => pan(step, 0),
      ArrowRight: () => pan(-step, 0),
    };
    const action = actions[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };

  const scale = () => (zoomed.current ?? fit.current)?.s ?? 1;
  const cursor = !isZoomed ? "ed-zoom-cursor" : dragging ? "cursor-grabbing" : "cursor-grab";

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
          The Gazette · No. {pad2(number)} · {formatDate(article.publishDate)}
        </p>
        {desktop && (
          <div role="group" aria-label="Zoom" className="flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.03] p-1">
            <ToolButton label="Zoom out" disabled={!isZoomed} onClick={() => zoomTo(scale() / 1.3)}>
              <Minus className="size-4" />
            </ToolButton>
            <span className={`${monoFont} min-w-14 text-center text-xs text-white/85`} aria-live="polite">
              {percent}%
            </span>
            <ToolButton label="Zoom in" disabled={percent >= MAX_SCALE * 100} onClick={() => zoomTo(scale() * 1.3)}>
              <Plus className="size-4" />
            </ToolButton>
            <span aria-hidden="true" className="mx-1 h-5 w-px bg-white/15" />
            <ToolButton label="Show the whole page" disabled={!isZoomed} onClick={showWhole}>
              <Maximize className="size-4" />
            </ToolButton>
          </div>
        )}
      </div>

      {/* The desk: the site's dark background with its pink and blue glows */}
      <div
        ref={desk}
        tabIndex={desktop ? 0 : undefined}
        role={desktop ? "region" : undefined}
        aria-label={desktop ? "Article clipping. Enter or plus zooms in, arrow keys move, Escape shows the whole page." : undefined}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          drag.current = null;
          setDragging(false);
        }}
        // (not the double-click whose first click just zoomed in)
        onDoubleClick={(event) => zoomed.current && event.timeStamp - clickedIn.current > 600 && showWhole()}
        onDragStart={(event) => event.preventDefault()}
        className={`relative rounded-[24px] border border-white/10 bg-[#0A0F17] bg-[radial-gradient(ellipse_at_12%_0%,rgba(237,36,122,0.2),transparent_45%),radial-gradient(ellipse_at_90%_100%,rgba(21,149,208,0.18),transparent_50%)] px-3 py-8 sm:px-6 lg:min-h-0 lg:flex-1 lg:select-none lg:overflow-hidden lg:p-0 ${
          desktop ? cursor : ""
        } ${isZoomed ? "lg:touch-none" : ""} ${focusRing}`}
      >
        <div
          ref={stage}
          className="relative mx-auto w-full max-w-[880px] transition-opacity duration-500 lg:absolute lg:left-0 lg:top-0 lg:mx-0 lg:w-[1200px] lg:max-w-none lg:origin-top-left lg:opacity-0"
        >
          <ArticleClipping article={article} number={number} />
        </div>

        {desktop && (
          <p
            className={`${monoFont} pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-[#0D131C]/85 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-white/65 backdrop-blur`}
          >
            <Search className="size-3" aria-hidden="true" />
            {isZoomed ? "Drag to move · Double-click or Esc for the whole page" : "Click anywhere to zoom in"}
          </p>
        )}
      </div>
    </div>
  );
}

function ToolButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`grid size-8 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35 disabled:hover:bg-transparent ${focusRing}`}
    >
      {children}
    </button>
  );
}
