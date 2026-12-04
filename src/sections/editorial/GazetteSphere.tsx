"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Hand } from "lucide-react";
import type { GazetteIssue } from "./types";
import { GazetteCover } from "./Covers";
import { formatMonthYear } from "./format";
import { focusRing, monoFont } from "./styles";

/*
 * The Gazette collection on a slowly turning 3D ring inside a glass sphere.
 * Drag (mouse or touch), use the arrow buttons or the arrow keys to rotate;
 * the issue facing you is the selected one. Clicking the front issue opens
 * it; clicking any other issue turns the sphere to it.
 */

const mod = (a: number, n: number) => ((a % n) + n) % n;

export function GazetteSphere({
  issues,
  active,
  onActiveChange,
  onOpen,
}: {
  issues: GazetteIssue[];
  active: number;
  onActiveChange: (index: number) => void;
  onOpen: (index: number) => void;
}) {
  const n = issues.length;
  const step = 360 / n;
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; start: number; moved: boolean; id: number } | null>(null);
  const [rotation, setRotation] = useState(-active * step);
  const [dragging, setDragging] = useState(false);
  const [radius, setRadius] = useState(220);

  // Ring radius follows the sphere's size.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setRadius(entry.contentRect.width * 0.36));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // When the selection changes from outside (edition list), turn to it the short way.
  useEffect(() => {
    setRotation((r) => {
      const current = mod(Math.round(-r / step), n);
      if (current === active) return r;
      let delta = mod(active - current, n);
      if (delta > n / 2) delta -= n;
      return r - delta * step;
    });
  }, [active, n, step]);

  const settle = (r: number) => {
    const snapped = Math.round(r / step) * step;
    setRotation(snapped);
    onActiveChange(mod(Math.round(-snapped / step), n));
  };
  const turnBy = (k: number) => settle(rotation - k * step);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    drag.current = { x: event.clientX, start: rotation, moved: false, id: event.pointerId };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = event.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(d.id);
    }
    if (d.moved) setRotation(d.start + dx * 0.4);
  };
  const onPointerUp = () => {
    const d = drag.current;
    if (d?.moved) {
      setDragging(false);
      settle(rotation);
    }
    // Let the click that follows a drag be ignored, then forget the drag.
    setTimeout(() => {
      drag.current = null;
    }, 0);
  };

  const onCoverClick = (i: number) => {
    if (drag.current?.moved) return;
    if (i === active) onOpen(i);
    else {
      let delta = mod(i - active, n);
      if (delta > n / 2) delta -= n;
      turnBy(delta);
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      turnBy(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      turnBy(-1);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div
        ref={box}
        role="group"
        aria-roledescription="carousel"
        aria-label="Gazette issues. Use the left and right arrow keys to turn."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDragStart={(event) => event.preventDefault()}
        className={`relative aspect-square w-full max-w-[560px] touch-pan-y select-none rounded-full ${dragging ? "cursor-grabbing" : "cursor-grab"} ${focusRing}`}
      >
        {/* Glass sphere */}
        <div
          aria-hidden="true"
          className="absolute inset-[4%] rounded-full border border-white/10 bg-[radial-gradient(circle_at_32%_26%,rgba(255,255,255,0.14),rgba(201,108,142,0.07)_38%,rgba(13,19,28,0)_70%)] shadow-[inset_0_0_90px_rgba(201,108,142,0.14),inset_0_-30px_60px_rgba(0,0,0,0.35)]"
        />
        <div aria-hidden="true" className="absolute left-[30%] top-[10%] h-[12%] w-[22%] -rotate-[24deg] rounded-[50%] bg-white/[0.07] blur-md" />

        {/* Back half of the orbit ring (behind the covers) */}
        <div aria-hidden="true" className="absolute inset-x-[-6%] top-1/2 h-[20%] -translate-y-1/2 -rotate-[6deg] rounded-[50%] border border-[#C96C8E]/25" />

        {/* The turning ring of covers */}
        <div className="absolute inset-0 [perspective:1400px]">
          <div
            className={`absolute inset-0 [transform-style:preserve-3d] ${dragging ? "" : "transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none"}`}
            style={{ transform: `rotateX(-8deg) rotateY(${rotation}deg)` }}
          >
            {issues.map((issue, i) => {
              const facing = mod(Math.round(-rotation / step), n) === i;
              // How far this cover is from facing you, 0 (front) .. 1 (back)
              const away = Math.abs(((mod(i * step + rotation + 180, 360)) - 180) / 180);
              return (
                <button
                  key={issue.pdfUrl}
                  type="button"
                  tabIndex={facing ? 0 : -1}
                  aria-label={facing ? `Open ${issue.issueTitle}` : `Turn to ${issue.issueTitle}`}
                  onClick={() => onCoverClick(i)}
                  className={`group absolute left-1/2 top-1/2 aspect-[3/4] w-[33%] [transform-style:preserve-3d] ${focusRing}`}
                  style={{
                    transform: `translate(-50%, -50%) rotateY(${i * step}deg) translateZ(${radius}px)`,
                    opacity: 1 - away * 0.55,
                  }}
                >
                  {/* Front */}
                  <span className="absolute inset-0 block [backface-visibility:hidden]">
                    <GazetteCover
                      issue={issue}
                      className={`h-full w-full rounded-[3px] transition-shadow duration-500 ${
                        facing && !dragging
                          ? "shadow-[0_0_0_2px_rgba(201,108,142,0.9),0_30px_60px_-15px_rgba(0,0,0,0.9),0_0_60px_rgba(201,108,142,0.35)]"
                          : "shadow-[0_20px_40px_-15px_rgba(0,0,0,0.9)]"
                      }`}
                    />
                    {facing && !dragging && (
                      <span className={`${monoFont} absolute -bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#C96C8E] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0D131C] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100`}>
                        Click to open
                      </span>
                    )}
                  </span>
                  {/* Back: plain paper */}
                  <span className="absolute inset-0 grid place-items-center rounded-[3px] bg-[#d9d0c3] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    <span className="font-[family-name:var(--font-editorial-display)] text-xl text-[#0D131C]/30">The Gazette</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Front half of the orbit ring (over the covers) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-6%] top-1/2 h-[20%] -translate-y-1/2 -rotate-[6deg] rounded-[50%] border-b-2 border-[#F3C6D8]/40 [mask-image:linear-gradient(180deg,transparent_50%,black_50%)]"
        />
        {/* Floor shadow */}
        <div aria-hidden="true" className="absolute -bottom-[2%] left-1/2 h-[6%] w-[46%] -translate-x-1/2 rounded-[50%] bg-black/50 blur-xl" />
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          aria-label="Turn to the previous issue"
          onClick={() => turnBy(-1)}
          className={`grid size-11 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-[#C96C8E] hover:text-[#C96C8E] ${focusRing}`}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <span className={`${monoFont} inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2.5 text-[11px] uppercase tracking-[0.16em] text-white/60`}>
          <Hand className="size-3.5" aria-hidden="true" />
          Drag to rotate
        </span>
        <button
          type="button"
          aria-label="Turn to the next issue"
          onClick={() => turnBy(1)}
          className={`grid size-11 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-[#C96C8E] hover:text-[#C96C8E] ${focusRing}`}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {issues[active] ? `${formatMonthYear(issues[active].month, issues[active].year)} issue selected` : ""}
      </p>
    </div>
  );
}
