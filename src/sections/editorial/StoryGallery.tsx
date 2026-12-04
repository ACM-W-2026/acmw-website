"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { focusRing, monoFont } from "./styles";

/**
 * A sideways-scrolling row of stories. Works with trackpads, touch, the
 * arrow buttons, the keyboard (Tab moves through the stories) and mouse
 * dragging. A thin bar shows how far along the row you are.
 */
export function StoryGallery({ label, children }: { label: string; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 1);
      setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft > max - 8 });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const page = (direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };

  // Mouse drag to scroll (touch and trackpads already scroll natively).
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0 || !track.current) return;
    drag.current = { x: event.clientX, left: track.current.scrollLeft, moved: false };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = track.current;
    const state = drag.current;
    if (!el || !state) return;
    const dx = event.clientX - state.x;
    if (!state.moved && Math.abs(dx) > 6) {
      state.moved = true;
      el.dataset.dragging = "";
      el.setPointerCapture(event.pointerId);
    }
    if (state.moved) el.scrollLeft = state.left - dx;
  };
  const endDrag = () => {
    const el = track.current;
    if (el) delete el.dataset.dragging;
    // Keep `moved` until the click that follows a drag has been swallowed.
    setTimeout(() => {
      drag.current = null;
    }, 0);
  };
  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (drag.current?.moved) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  return (
    <div className="ed-gallery-timeline">
      <div
        ref={track}
        role="region"
        aria-label={label}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(event) => event.preventDefault()}
        className="ed-gallery -mx-4 flex cursor-grab snap-x snap-mandatory scroll-px-4 items-start gap-10 overflow-x-auto px-4 pt-4 pb-10 sm:-mx-8 sm:scroll-px-8 sm:gap-14 sm:px-8"
      >
        {children}
        {/* End spacer so the last card can reach the start position */}
        <div aria-hidden="true" className="w-[10vw] shrink-0" />
      </div>

      <div className="mt-4 flex items-center gap-6">
        <div aria-hidden="true" className="relative h-px flex-1 bg-white/10">
          <div
            className="absolute inset-y-0 left-0 bg-[#C96C8E] transition-[width] duration-200"
            style={{ width: `${Math.max(8, progress * 100)}%` }}
          />
        </div>
        <span className={`${monoFont} hidden text-[10px] uppercase tracking-[0.18em] text-[#F5F8FA]/40 sm:block`}>Drag or scroll</span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => page(-1)}
            disabled={edges.start}
            aria-label="Previous stories"
            className={`grid size-11 place-items-center rounded-full border border-white/15 text-[#F5F8FA]/80 transition-colors hover:border-[#C96C8E] hover:text-[#C96C8E] disabled:opacity-30 disabled:hover:border-white/15 disabled:hover:text-[#F5F8FA]/80 ${focusRing}`}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => page(1)}
            disabled={edges.end}
            aria-label="Next stories"
            className={`grid size-11 place-items-center rounded-full border border-white/15 text-[#F5F8FA]/80 transition-colors hover:border-[#C96C8E] hover:text-[#C96C8E] disabled:opacity-30 disabled:hover:border-white/15 disabled:hover:text-[#F5F8FA]/80 ${focusRing}`}
          >
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
