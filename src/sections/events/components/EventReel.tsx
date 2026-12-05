"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { formatEventDate, KIND_LABEL, matrixLabel } from "../lib";
import type { EventRecord } from "../types";
import { DotMatrix } from "./DotMatrix";
import { Icon } from "./Icon";
import { focusRing } from "./primitives";
import { StatusChip } from "./StatusChip";
import { ThreadArt } from "./ThreadArt";

export type ReelItem = { event: EventRecord; registrationOpen: boolean } | { next: true };

/**
 * The curved reel under the hero: a horizontal snap-scroller seen through a
 * fixed curved window (narrow in the middle, taller at the edges), so panels
 * slide through the curve. Drag with a mouse, swipe on touch, use a trackpad,
 * or the arrow buttons. Pulling it lights the dot matrix on every panel.
 *
 * It loops: the panels are rendered three times and the scroll position is
 * quietly moved back into the middle copy whenever it nears either end, so
 * it never runs out. The two outer copies still work with the mouse and touch
 * (hover, click), but are hidden from screen readers and skipped by Tab, so
 * those see each event once.
 */
export function EventReel({ items }: { items: ReelItem[] }) {
  const clipId = useId().replace(/:/g, "");
  const scroller = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [pulling, setPulling] = useState(false);
  const loop = items.length >= 3;
  const copies = loop ? [0, 1, 2] : [1];

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let down = false, moved = false, startX = 0, startLeft = 0;

    // Width of one copy of the panels (distance from copy 0 to copy 1).
    let copyW = 0;
    const measure = () => {
      if (!loop) return;
      const firsts = el.querySelectorAll<HTMLElement>("li[data-first]");
      copyW = firsts.length > 1 ? firsts[1].offsetLeft - firsts[0].offsetLeft : 0;
    };
    // Move back into the middle copy; returns how far it moved.
    const recenter = () => {
      if (!copyW) return 0;
      let d = 0;
      if (el.scrollLeft < copyW * 0.5) d = copyW;
      else if (el.scrollLeft > copyW * 1.5) d = -copyW;
      if (d) el.scrollLeft += d;
      return d;
    };

    const onScroll = () => {
      if (!bar.current) return;
      if (copyW) {
        // A marker for where you are within one loop.
        const f = (((el.scrollLeft - copyW) % copyW) + copyW) % copyW / copyW;
        bar.current.style.transform = `translateX(${f * 100 * items.length}%)`;
      } else {
        const max = el.scrollWidth - el.clientWidth;
        bar.current.style.transform = `scaleX(${max > 0 ? Math.max(0.06, el.scrollLeft / max) : 1})`;
      }
    };
    let settle = 0;
    const onScrollEnd = () => {
      if (!down) recenter();
    };
    const onScrollAny = () => {
      onScroll();
      // Fallback for browsers without the scrollend event.
      clearTimeout(settle);
      settle = window.setTimeout(onScrollEnd, 160);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) {
        moved = true;
        el.dataset.dragging = "true";
        setPulling(true);
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* optional */
        }
      }
      if (moved) {
        el.scrollLeft = startLeft - dx;
        startLeft += recenter();
      }
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      delete el.dataset.dragging;
      setPulling(false);
    };
    // A drag should never count as a click on the panel underneath.
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };

    measure();
    if (copyW) el.scrollLeft += copyW; // start in the middle copy
    const ro = new ResizeObserver(() => {
      const old = copyW;
      measure();
      if (old && copyW) el.scrollLeft += copyW - old;
      recenter();
    });
    ro.observe(el);
    el.addEventListener("scroll", onScrollAny, { passive: true });
    el.addEventListener("scrollend", onScrollEnd);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClick, true);
    onScroll();
    return () => {
      clearTimeout(settle);
      ro.disconnect();
      el.removeEventListener("scroll", onScrollAny);
      el.removeEventListener("scrollend", onScrollEnd);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, [loop, items.length]);

  const page = (dir: number) => {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 400) + 10), behavior: "smooth" });
  };

  return (
    <section aria-label="Events reel" className="relative">
      <svg aria-hidden width="0" height="0" className="absolute">
        <clipPath id={clipId} clipPathUnits="objectBoundingBox">
          <path d="M0,0 Q0.5,0.15 1,0 L1,1 Q0.5,0.85 0,1 Z" />
        </clipPath>
      </svg>

      <div style={{ clipPath: `url(#${clipId})` }}>
        <ul
          ref={scroller}
          className="ev-reel flex cursor-grab snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain px-[max(1.25rem,calc((100vw-72rem)/2))] select-none active:cursor-grabbing"
        >
          {copies.map((c) =>
            items.map((it, i) => {
              const clone = c !== 1;
              const key = `${c}-${"next" in it ? "next" : it.event.id}`;
              return "next" in it ? (
                <NextPanel key={key} pulling={pulling} clone={clone} first={i === 0} />
              ) : (
                <Panel key={key} item={it} pulling={pulling} clone={clone} first={i === 0} />
              );
            }),
          )}
        </ul>
      </div>

      <div className="ev-wrap mt-6 flex items-center gap-5">
        <span aria-hidden className="relative h-px flex-1 overflow-hidden bg-(--ev-rule)">
          <span
            ref={bar}
            className="absolute inset-y-0 left-0 origin-left bg-linear-to-r from-(--ev-blue) via-(--ev-text) to-(--ev-pink)"
            style={{ width: loop ? `${100 / items.length}%` : "100%", transform: loop ? undefined : "scaleX(0.06)" }}
          />
        </span>
        <span className="ev-mono hidden text-[0.72rem] tracking-[0.14em] text-(--ev-faint) uppercase sm:inline">Drag, swipe or</span>
        <div className="flex gap-1">
          <ReelButton label="Previous events" icon="arrow-left" onClick={() => page(-1)} />
          <ReelButton label="More events" icon="arrow-right" onClick={() => page(1)} />
        </div>
      </div>
    </section>
  );
}

const panelSize = "relative h-[clamp(22rem,36vw,30rem)] w-[80vw] shrink-0 snap-center sm:w-[46vw] xl:w-[min(30vw,26rem)]";

type CopyProps = { pulling: boolean; clone: boolean; first: boolean };
/** Outer loop copies: work with mouse and touch, skipped by screen readers and Tab. */
const copyAttrs = ({ clone, first }: CopyProps) => ({
  "aria-hidden": clone || undefined,
  "data-first": first ? "" : undefined,
});

function Panel({ item, pulling, ...copy }: { item: Extract<ReelItem, { event: EventRecord }> } & CopyProps) {
  const e = item.event;
  return (
    <li className={panelSize} {...copyAttrs({ pulling, ...copy })}>
      <Link
        href={`/events/${e.slug}`}
        tabIndex={copy.clone ? -1 : undefined}
        draggable={false}
        data-dm-host
        className={`group relative block size-full overflow-hidden bg-[#0b1119] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-(--ev-blue)`}
      >
        <ThreadArt seed={e.slug} kind={e.kind} className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.04]" />
        <DotMatrix label={matrixLabel(e)} active={pulling} />
        <div className="absolute inset-0 flex flex-col justify-between bg-linear-to-t from-[#0b1119] via-[#0b1119]/20 to-transparent p-6 sm:p-8">
          <div data-dm-avoid="top" className="flex items-center justify-between gap-3 pt-6">
            <span className="rounded-full bg-[#0b1119]/70 backdrop-blur-sm">
              <StatusChip status={e.status} />
            </span>
            <span className="ev-mono text-[0.7rem] tracking-[0.14em] text-(--ev-muted) uppercase">{KIND_LABEL[e.kind]}</span>
          </div>
          <div data-dm-avoid="bottom" className="pb-6">
            <p className="ev-mono text-[0.75rem] tracking-[0.12em] text-(--ev-pink-soft) uppercase">{formatEventDate(e)}</p>
            <h3
              className={`ev-display mt-2 leading-[0.95] transition-colors group-hover:text-(--ev-accent) ${
                // Long titles step down a size, so they wrap less and leave room for the dot date.
                e.title.length > 14 ? "text-[clamp(1.6rem,2.5vw,2.2rem)]" : "text-[clamp(2rem,3.4vw,2.9rem)]"
              }`}
            >
              {e.title}
            </h3>
            <p className="ev-mono mt-4 inline-flex items-center gap-2 text-[0.72rem] tracking-[0.14em] uppercase">
              {item.registrationOpen ? (
                <span className="rounded-full bg-(--ev-pink-strong) px-3 py-1.5 text-white">Register now</span>
              ) : (
                <span className="text-(--ev-muted) group-hover:text-(--ev-text)">View event</span>
              )}
              <Icon name="arrow-right" size={14} className="transition-transform group-hover:translate-x-1" />
            </p>
          </div>
        </div>
      </Link>
    </li>
  );
}

function NextPanel({ pulling, ...copy }: CopyProps) {
  return (
    <li className={panelSize} {...copyAttrs({ pulling, ...copy })}>
      <a href="#ev-upcoming" tabIndex={copy.clone ? -1 : undefined} draggable={false} data-dm-host className="group relative block size-full overflow-hidden bg-[#0b1119] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-(--ev-blue)">
        <ThreadArt seed="next-knot" kind="next" className="absolute inset-0 opacity-70" />
        <DotMatrix label={"SOON"} active={pulling} />
        <div className="absolute inset-0 flex flex-col justify-between bg-linear-to-t from-[#0b1119] via-[#0b1119]/30 to-transparent p-6 sm:p-8">
          <span data-dm-avoid="top" className="pt-6">
            <StatusChip status="upcoming" />
          </span>
          <div data-dm-avoid="bottom" className="pb-6">
            <p className="ev-mono text-[0.75rem] tracking-[0.12em] text-(--ev-faint) uppercase">Not announced yet</p>
            <h3 className="ev-display mt-2 text-[clamp(2rem,3.4vw,2.9rem)] leading-[0.95] italic">What’s next?</h3>
            <p className="ev-mono mt-4 text-[0.72rem] tracking-[0.14em] text-(--ev-muted) uppercase">How to hear first →</p>
          </div>
        </div>
      </a>
    </li>
  );
}

function ReelButton({ label, icon, onClick }: { label: string; icon: "arrow-left" | "arrow-right"; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`grid size-11 place-items-center rounded-full border border-(--ev-rule-strong) transition-colors hover:border-(--ev-accent-strong) hover:bg-(--ev-accent-strong) hover:text-white ${focusRing}`}
    >
      <Icon name={icon} />
    </button>
  );
}
