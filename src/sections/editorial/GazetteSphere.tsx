"use client";

import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Hand } from "lucide-react";
import type { GazetteIssue } from "./types";
import { GazetteCover } from "./Covers";
import { formatMonthYear } from "./format";
import { seeded } from "./art";
import { focusRing, monoFont } from "./styles";

/*
 * The Gazette collection on a turning 3D ring inside a glowing glass sphere,
 * circled by an orbit with a small satellite. Drag (mouse or touch), use the
 * arrow buttons or the arrow keys to rotate; the issue facing you is the
 * selected one. Clicking the front issue opens it; clicking any other issue
 * turns the sphere to it.
 */

const mod = (a: number, n: number) => ((a % n) + n) % n;

// Fixed sparkle positions inside the sphere (seeded, so server and browser agree).
const SPARKLES = (() => {
  const rand = seeded("gazette-sphere");
  return Array.from({ length: 14 }, () => {
    const angle = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 44;
    return { left: 50 + Math.cos(angle) * r, top: 50 + Math.sin(angle) * r, size: 1 + rand() * 2.2, delay: rand() * 4 };
  });
})();

// The orbit, in a 100×100 box: a flat ellipse tilted to match the ring of covers.
const ORBIT = "M 2 56 A 48 11 0 1 0 98 56 A 48 11 0 1 0 2 56";

export function GazetteSphere({
  issues,
  active,
  onActiveChange,
  onOpen,
  className = "",
}: {
  issues: GazetteIssue[];
  active: number;
  onActiveChange: (index: number) => void;
  onOpen: (index: number) => void;
  /** Sizing for the sphere itself (it stays square). */
  className?: string;
}) {
  const n = issues.length;
  const step = 360 / n;
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; start: number; moved: boolean; id: number } | null>(null);
  const [rotation, setRotation] = useState(-active * step);
  const [dragging, setDragging] = useState(false);
  const [radius, setRadius] = useState(200);

  // Ring radius follows the sphere's size.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setRadius(entry.contentRect.width * 0.34));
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

  const turnFromScroll = useEffectEvent((direction: number) => turnBy(direction));

  useEffect(() => {
    const sphere = box.current;
    if (!sphere || n < 2) return;

    let distance = 0;
    let lastWheelAt = -Infinity;
    let turned = false;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || drag.current?.moved || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      // Momentum sends more wheel events after the turn. Keep them in the
      // same gesture until horizontal input has been quiet for 80 ms.
      if (event.timeStamp - lastWheelAt >= 80) {
        distance = 0;
        turned = false;
      }
      lastWheelAt = event.timeStamp;
      if (turned) return;

      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? sphere.clientWidth : 1;
      distance += event.deltaX * unit;
      if (Math.abs(distance) < 36) return;

      turned = true;
      turnFromScroll(Math.sign(distance));
    };

    sphere.addEventListener("wheel", onWheel, { passive: false });
    return () => sphere.removeEventListener("wheel", onWheel);
  }, [n]);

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

  const rim: CSSProperties = {
    background: "conic-gradient(from 210deg, #1595D0, #6F7BF7 18%, #ED247A 45%, #F3A0C4 60%, #ED247A 72%, #1595D0)",
    WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))",
    mask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))",
  };

  const orbit = (part: "back" | "front") => (
    <svg aria-hidden="true" viewBox="0 0 100 100" className="pointer-events-none absolute inset-[-7%] h-[114%] w-[114%] overflow-visible">
      <defs>
        <linearGradient id={`ed-orbit-${part}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ED247A" />
          <stop offset="0.5" stopColor="#F3A0C4" />
          <stop offset="1" stopColor="#1595D0" />
        </linearGradient>
        <clipPath id={`ed-orbit-clip-${part}`}>
          <rect x="-10" width="120" y={part === "front" ? 56 : -10} height={part === "front" ? 60 : 66} />
        </clipPath>
      </defs>
      <g transform="rotate(-9 50 56)" clipPath={`url(#ed-orbit-clip-${part})`}>
        <path d={ORBIT} fill="none" stroke={`url(#ed-orbit-${part})`} strokeWidth={part === "front" ? 1.6 : 1.2} opacity={part === "front" ? 0.35 : 0.2} className="blur-[2px]" />
        <path d={ORBIT} fill="none" stroke={`url(#ed-orbit-${part})`} strokeWidth={part === "front" ? 0.45 : 0.3} opacity={part === "front" ? 0.95 : 0.5} />
        {part === "front" && (
          // A small satellite travelling along the orbit
          <circle r="0.9" fill="#fff" className="motion-reduce:hidden [filter:drop-shadow(0_0_1.5px_#F3A0C4)]">
            <animateMotion dur="14s" repeatCount="indefinite" path={ORBIT} />
          </circle>
        )}
      </g>
    </svg>
  );

  return (
    <div className="flex w-full flex-col items-center">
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
        className={`relative aspect-square touch-pan-y select-none rounded-full ${dragging ? "cursor-grabbing" : "cursor-grab"} ${focusRing} ${className}`}
      >
        {/* Glow around the sphere */}
        <div aria-hidden="true" className="absolute inset-[1%] rounded-full bg-[conic-gradient(from_210deg,#1595D0,#ED247A_45%,#1595D0)] opacity-30 blur-3xl" />
        {/* Glass body */}
        <div
          aria-hidden="true"
          className="absolute inset-[5%] rounded-full bg-[radial-gradient(circle_at_34%_28%,rgba(255,255,255,0.13),rgba(111,123,247,0.08)_30%,rgba(13,19,28,0.55)_62%,rgba(237,36,122,0.12)_100%)] shadow-[inset_0_0_80px_rgba(237,36,122,0.18),inset_0_-40px_60px_rgba(0,0,0,0.45)]"
        />
        {/* Neon rim: a soft glow and a crisp line */}
        <div aria-hidden="true" className="absolute inset-[5%] rounded-full opacity-70 blur-[6px]" style={rim} />
        <div aria-hidden="true" className="absolute inset-[5%] rounded-full" style={rim} />
        {/* Highlight on the glass */}
        <div aria-hidden="true" className="absolute left-[24%] top-[11%] h-[11%] w-[26%] -rotate-[28deg] rounded-[50%] bg-white/[0.09] blur-md" />
        {/* Sparkles */}
        {SPARKLES.map((s, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="ed-twinkle absolute rounded-full bg-white"
            style={{
              left: `${s.left.toFixed(6)}%`,
              top: `${s.top.toFixed(6)}%`,
              width: `${s.size.toFixed(6)}px`,
              height: `${s.size.toFixed(6)}px`,
              animationDelay: `${s.delay.toFixed(6)}s`,
            }}
          />
        ))}

        {orbit("back")}

        {/* The turning ring of covers */}
        <div className="absolute inset-0 [perspective:1400px]">
          <div
            className={`absolute inset-0 [transform-style:preserve-3d] ${dragging ? "" : "transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none"}`}
            style={{ transform: `rotateX(-8deg) rotateY(${rotation}deg)` }}
          >
            {issues.map((issue, i) => {
              const facing = mod(Math.round(-rotation / step), n) === i;
              // How far this cover is from facing you, 0 (front) .. 1 (back)
              const away = Math.abs((mod(i * step + rotation + 180, 360) - 180) / 180);
              return (
                <button
                  key={issue.pdfUrl}
                  type="button"
                  tabIndex={facing ? 0 : -1}
                  aria-label={facing ? `Open ${issue.issueTitle}` : `Turn to ${issue.issueTitle}`}
                  onClick={() => onCoverClick(i)}
                  className={`group absolute left-1/2 top-1/2 aspect-[3/4] w-[34%] [transform-style:preserve-3d] ${focusRing}`}
                  style={{
                    transform: `translate(-50%, -50%) rotateY(${i * step}deg) translateZ(${radius}px)`,
                    opacity: 1 - away * 0.5,
                  }}
                >
                  {/* Front */}
                  <span className="absolute inset-0 block [backface-visibility:hidden]">
                    <GazetteCover
                      issue={issue}
                      className={`h-full w-full rounded-[4px] transition-shadow duration-500 ${
                        facing && !dragging
                          ? "shadow-[0_0_0_2px_rgba(243,160,196,0.95),0_30px_60px_-15px_rgba(0,0,0,0.9),0_0_70px_rgba(237,36,122,0.45)]"
                          : "shadow-[0_20px_40px_-15px_rgba(0,0,0,0.9)]"
                      }`}
                    />
                    {facing && !dragging && (
                      <span className={`${monoFont} absolute -bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#ED247A] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100`}>
                        Click to open
                      </span>
                    )}
                  </span>
                  {/* Back: plain paper */}
                  <span className="absolute inset-0 grid place-items-center rounded-[4px] bg-[#d9d0c3] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    <span className="font-[family-name:var(--font-editorial-blackletter)] text-xl text-[#0D131C]/30">The Gazette</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {orbit("front")}
        {/* Reflection under the sphere */}
        <div aria-hidden="true" className="absolute -bottom-[3%] left-1/2 h-[7%] w-[52%] -translate-x-1/2 rounded-[50%] bg-[#ED247A]/25 blur-2xl" />
      </div>

      {/* Keep the controls above covers that project past the sphere. */}
      <div className="relative z-10 mt-3 flex items-center gap-3">
        <button
          type="button"
          aria-label="Turn to the previous issue"
          onClick={() => turnBy(-1)}
          className={`grid size-10 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-[#ED247A] hover:text-[#F3A0C4] ${focusRing}`}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#F3A0C4]/70 bg-[#4A2139] px-3 py-2 text-sm font-semibold leading-tight text-[#FFF2F8] sm:px-4">
          <Hand className="size-4 shrink-0 text-[#F3A0C4]" aria-hidden="true" />
          <span>
            Drag to rotate
            <span className="hidden text-xs font-normal text-[#F3C7DB] [@media(any-pointer:fine)]:block">Or scroll sideways</span>
          </span>
        </span>
        <button
          type="button"
          aria-label="Turn to the next issue"
          onClick={() => turnBy(1)}
          className={`grid size-10 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-[#ED247A] hover:text-[#F3A0C4] ${focusRing}`}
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
