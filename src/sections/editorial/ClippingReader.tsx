"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowLeft, Minus, Plus, Search } from "lucide-react";
import type { Article } from "./types";
import { formatDate } from "./format";
import { ArticleClipping } from "./ArticleClipping";
import { ScrollToTop } from "./ScrollToTop";
import { pad2 } from "./art";
import { focusRing, monoFont } from "./styles";

/*
 * Reading an article: the selected story as one newspaper clipping, laid out
 * at a fixed width (1200px or wider) and scaled so the whole page fits on the screen.
 * A magnifying glass follows the pointer and shows the paper under it
 * enlarged, so the small print reads comfortably without zooming or
 * scrolling. Scroll (or the + and - buttons) changes its power.
 * Keyboard: focus the page, then the arrows move the glass and + / - change
 * the power. On phones the clipping is simply laid out in the page.
 */

// Widths the clipping can be laid out at. Wide, short screens use a wider
// layout, which is shorter, so it can be shown larger.
const PAGE_WIDTHS = [1200, 1350, 1500, 1650];
const GAP = 24; // space kept around the clipping
const LENS = 260; // lens diameter in screen pixels
const MIN_POWER = 1.5;
const MAX_POWER = 4;

type Fit = { s: number; x: number; y: number; width: number; height: number };
type Spot = { u: number; v: number; touch: boolean };

export function ClippingReader({ article, number }: { article: Article; number: number }) {
  const desk = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const lensPage = useRef<HTMLDivElement>(null);
  const fit = useRef<Fit | null>(null);
  const spot = useRef<Spot | null>(null);
  const powerRef = useRef(2.5);
  const onRef = useRef(true);
  const [desktop, setDesktop] = useState(false);
  const [power, setPower] = useState(2.5);
  const [on, setOn] = useState(true);

  // The page and its copy inside the lens. Memoised so changing the power
  // doesn't re-render either.
  const page = useMemo(() => <ArticleClipping article={article} number={number} />, [article, number]);
  const copy = useMemo(() => <ArticleClipping article={article} number={number} decorative />, [article, number]);

  /** Moves the lens and its enlarged copy. Writes styles directly, so it can run on every pointer move. */
  const draw = () => {
    const el = lens.current;
    const inner = lensPage.current;
    if (!el || !inner) return;
    const f = fit.current;
    const p = spot.current;
    if (!f || !p || !onRef.current) {
      el.style.opacity = "0";
      if (desk.current) desk.current.style.cursor = "";
      return;
    }
    const z = f.s * powerRef.current;
    const cx = f.x + p.u * f.s;
    // On touch the glass sits above the finger, so the finger doesn't hide it.
    const cy = f.y + p.v * f.s - (p.touch ? LENS * 0.7 : 0);
    el.style.opacity = "1";
    el.style.transform = `translate(${cx - LENS / 2}px, ${cy - LENS / 2}px)`;
    inner.style.width = `px`;
    inner.style.transform = `translate(${LENS / 2 - p.u * z}px, ${LENS / 2 - p.v * z}px) scale(${z})`;
    if (desk.current) desk.current.style.cursor = p.touch ? "" : "none";
  };

  // Fit the whole clipping on the desk (large screens only).
  useLayoutEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const d = desk.current;
    const st = stage.current;
    if (!d || !st) return;
    const layout = () => {
      if (!mq.matches) {
        fit.current = null;
        st.style.transform = "";
        st.style.opacity = "";
        st.style.width = "";
        draw();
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
      const x = (d.clientWidth - width * s) / 2;
      const y = (d.clientHeight - height * s) / 2;
      fit.current = { s, x, y, width, height };
      st.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
      st.style.opacity = "1";
      draw();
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

  const changePower = (next: number) => {
    const k = Math.min(MAX_POWER, Math.max(MIN_POWER, next));
    powerRef.current = k;
    setPower(Math.round(k * 10) / 10);
    draw();
  };

  const toggle = () => {
    onRef.current = !onRef.current;
    setOn(onRef.current);
    draw();
  };

  // Scrolling over the page changes the power instead of scrolling.
  useEffect(() => {
    const d = desk.current;
    if (!d || !desktop) return;
    const onWheel = (event: WheelEvent) => {
      if (!onRef.current || !spot.current) return;
      event.preventDefault();
      changePower(powerRef.current * Math.exp(-event.deltaY * 0.0015));
    };
    d.addEventListener("wheel", onWheel, { passive: false });
    return () => d.removeEventListener("wheel", onWheel);
    // changePower only touches refs and a state setter
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desktop]);

  const pointAt = (event: PointerEvent<HTMLDivElement>) => {
    const f = fit.current;
    const d = desk.current;
    if (!f || !d) return;
    const rect = d.getBoundingClientRect();
    const u = (event.clientX - rect.left - f.x) / f.s;
    const v = (event.clientY - rect.top - f.y) / f.s;
    const inside = u >= 0 && u <= f.width && v >= 0 && v <= f.height;
    spot.current = inside ? { u, v, touch: event.pointerType !== "mouse" } : null;
    draw();
  };
  const hide = () => {
    spot.current = null;
    draw();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const f = fit.current;
    if (!f) return;
    const move = (du: number, dv: number) => {
      const p = spot.current ?? { u: f.width / 2, v: f.height / 2, touch: false };
      spot.current = {
        u: Math.min(f.width, Math.max(0, p.u + du)),
        v: Math.min(f.height, Math.max(0, p.v + dv)),
        touch: false,
      };
      draw();
    };
    const step = event.shiftKey ? 160 : 50;
    const actions: Record<string, () => void> = {
      ArrowUp: () => move(0, -step),
      ArrowDown: () => move(0, step),
      ArrowLeft: () => move(-step, 0),
      ArrowRight: () => move(step, 0),
      "+": () => changePower(powerRef.current + 0.5),
      "=": () => changePower(powerRef.current + 0.5),
      "-": () => changePower(powerRef.current - 0.5),
      m: toggle,
      Escape: hide,
    };
    const action = actions[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };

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
          <div role="group" aria-label="Magnifying glass" className="flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.03] p-1">
            <button
              type="button"
              aria-pressed={on}
              onClick={toggle}
              className={`${monoFont} inline-flex items-center gap-2 rounded-full px-3 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                on ? "bg-[#ED247A]/20 text-[#F3A0C4]" : "text-white/60 hover:bg-white/10"
              } ${focusRing}`}
            >
              <Search className="size-3.5" aria-hidden="true" />
              Magnifier
            </button>
            <span aria-hidden="true" className="mx-1 h-5 w-px bg-white/15" />
            <ToolButton label="Less magnification" disabled={!on || power <= MIN_POWER} onClick={() => changePower(powerRef.current - 0.5)}>
              <Minus className="size-4" />
            </ToolButton>
            <span className={`${monoFont} min-w-12 text-center text-xs text-white/85`} aria-live="polite">
              {power.toFixed(1)}×<span className="sr-only"> magnification</span>
            </span>
            <ToolButton label="More magnification" disabled={!on || power >= MAX_POWER} onClick={() => changePower(powerRef.current + 0.5)}>
              <Plus className="size-4" />
            </ToolButton>
          </div>
        )}
      </div>

      {/* The desk: the site's dark background with its pink and blue glows */}
      <div
        ref={desk}
        tabIndex={desktop ? 0 : undefined}
        role={desktop ? "region" : undefined}
        aria-label={desktop ? "Article clipping. Arrow keys move the magnifying glass, plus and minus change its power, M turns it on or off." : undefined}
        onKeyDown={onKeyDown}
        onPointerMove={pointAt}
        onPointerDown={pointAt}
        onPointerLeave={hide}
        onPointerUp={(event) => event.pointerType !== "mouse" && hide()}
        onFocus={(event) => {
          if (event.target === event.currentTarget && event.currentTarget.matches(":focus-visible") && fit.current && !spot.current) {
            spot.current = { u: fit.current.width / 2, v: fit.current.height / 3, touch: false };
            draw();
          }
        }}
        onBlur={hide}
        onDragStart={(event) => event.preventDefault()}
        className={`relative rounded-[24px] border border-white/10 bg-[#0A0F17] bg-[radial-gradient(ellipse_at_12%_0%,rgba(237,36,122,0.2),transparent_45%),radial-gradient(ellipse_at_90%_100%,rgba(70,120,220,0.18),transparent_50%)] px-3 py-8 sm:px-6 lg:min-h-0 lg:flex-1 lg:select-none lg:overflow-hidden lg:p-0 ${
          on ? "lg:touch-none" : ""
        } ${focusRing}`}
      >
        <div
          ref={stage}
          className="relative mx-auto transition-opacity duration-500 w-full max-w-[880px] lg:absolute lg:left-0 lg:top-0 lg:mx-0 lg:w-[1200px] lg:max-w-none lg:origin-top-left lg:opacity-0"
        >
          {page}
        </div>

        {desktop && (
          <>
            {/* The magnifying glass */}
            <div
              ref={lens}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-10 opacity-0 transition-opacity duration-150"
              style={{ width: LENS, height: LENS }}
            >
              <div className="absolute left-[85%] top-[85%] h-24 w-5 origin-top -translate-x-1/2 -rotate-45 rounded-full bg-[linear-gradient(90deg,#2a1520,#7a3556_45%,#2a1520)] shadow-[0_10px_20px_rgba(0,0,0,0.55)]" />
              <div className="absolute inset-0 overflow-hidden rounded-full bg-[#0A0F17] shadow-[0_0_0_3px_#F3A0C4,0_0_0_8px_rgba(24,14,22,0.9),0_0_34px_10px_rgba(237,36,122,0.35),0_20px_40px_rgba(0,0,0,0.6)]">
                <div ref={lensPage} inert className="absolute left-0 top-0 w-[1200px] origin-top-left">
                  {copy}
                </div>
                {/* Glare on the glass */}
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_22%,rgba(255,255,255,0.3),transparent_32%)] shadow-[inset_0_0_24px_rgba(0,0,0,0.35)]" />
              </div>
            </div>

            <p
              className={`${monoFont} pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-[#0D131C]/80 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-white/60 backdrop-blur`}
            >
              <Search className="size-3" aria-hidden="true" />
              {on ? "Move over the page to read · Scroll to change power" : "Magnifier off"}
            </p>
          </>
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
