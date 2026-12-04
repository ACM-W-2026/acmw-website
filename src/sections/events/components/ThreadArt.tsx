"use client";

import { useEffect, useRef } from "react";
import type { EventKind } from "../types";

/*
 * Generative "woven threads" in the handbook palette: bundles of crisp 1px
 * lines that twist like silk ribbons. Each event gets its own pattern
 * (seeded from its slug) and colours (from its kind). The weave moves with
 * page scroll and with the panel's horizontal position, so scrolling the
 * reel shifts it too. One shared animation loop serves every canvas and only
 * draws the ones on screen. Reduced motion: drawn once, still.
 */

const PALETTES: Record<EventKind | "next", string[]> = {
  flagship: ["#ED247A", "#F4609D", "#F5F8FA"],
  contest: ["#1595D0", "#4FB3BF", "#F5F8FA"],
  celebration: ["#C96C8E", "#ED247A", "#F5F8FA"],
  workshop: ["#278F9B", "#4FB3BF", "#1595D0"],
  next: ["#1595D0", "#ED247A", "#F5F8FA"],
};

function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

type Item = { draw: (t: number) => void; visible: boolean };
const items = new Set<Item>();
let frame = 0;
const loop = (t: number) => {
  let any = false;
  for (const it of items) {
    if (!it.visible) continue;
    any = true;
    it.draw(t);
  }
  frame = any ? requestAnimationFrame(loop) : 0;
};
const wake = () => {
  if (!frame) frame = requestAnimationFrame(loop);
};

export function ThreadArt({ seed, kind, className = "" }: { seed: string; kind: EventKind | "next"; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const rand = seeded(seed);
    const palette = PALETTES[kind];
    const bundles = Array.from({ length: 3 }, (_, b) => ({
      color: palette[b % palette.length],
      cy: 0.25 + rand() * 0.5,
      amp: 0.08 + rand() * 0.16,
      k: 1.2 + rand() * 2.2,
      k2: 2.5 + rand() * 3,
      twist: 0.8 + rand() * 1.8,
      spread: 0.05 + rand() * 0.09,
      phase: rand() * Math.PI * 2,
      lines: 12 + Math.floor(rand() * 8),
    }));
    const glow = palette[0];

    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = r.width;
      h = r.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
    };

    const draw = (t: number) => {
      if (!w || !h) return;
      const r = canvas.getBoundingClientRect();
      const drift = still ? 0 : t * 0.00012;
      const scroll = still ? 0 : window.scrollY * 0.0016;
      const pan = still ? 0 : ((r.left + r.width / 2) / window.innerWidth - 0.5) * 1.6;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#0b1119";
      ctx.fillRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w * 0.85, h * 0.1, 0, w * 0.85, h * 0.1, Math.max(w, h));
      g.addColorStop(0, `${glow}33`);
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      ctx.lineWidth = 1;
      for (const b of bundles) {
        const ph = b.phase + drift + scroll + pan;
        for (let i = 0; i < b.lines; i++) {
          const u = i / (b.lines - 1) - 0.5;
          ctx.strokeStyle = b.color;
          ctx.globalAlpha = 0.25 + 0.6 * (1 - Math.abs(u) * 1.6);
          ctx.beginPath();
          for (let x = -4; x <= w + 4; x += 5) {
            const fx = x / w;
            const twist = Math.cos(fx * Math.PI * b.twist + ph * 0.9);
            const y =
              h * b.cy +
              h * b.amp * Math.sin(fx * Math.PI * b.k + ph) +
              h * 0.04 * Math.sin(fx * Math.PI * b.k2 - ph * 0.7) +
              u * h * b.spread * 2 * twist;
            if (x === -4) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    const item: Item = { draw, visible: false };
    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      item.visible = e.isIntersecting && !still;
      if (item.visible) wake();
    });
    io.observe(canvas);
    resize();
    draw(0);
    if (!still) items.add(item);

    return () => {
      items.delete(item);
      ro.disconnect();
      io.disconnect();
    };
  }, [seed, kind]);

  return <canvas ref={ref} aria-hidden className={`block size-full ${className}`} />;
}
