"use client";

import { useEffect, useRef } from "react";

/*
 * Dot-matrix reveal: an LED-style panel that sweeps out from the pointer and
 * spells a short label (e.g. "09 MAR") in fine lit dots. Letters come from a
 * hand-defined 5x7 LED font; each font pixel is drawn as a solid block of
 * small dots, so the shapes stay crisp while the texture stays fine. Triggered by hovering the nearest [data-dm-host] ancestor, or by
 * the `active` prop (the reel sets it while it's being dragged). Decorative
 * only; the same text is in the page as real HTML. Off for reduced motion
 * and touch-only hover.
 */

/* Classic 5x7 LED glyphs: 7 rows of 5 columns, "1" = lit. */
const FONT: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11100", "10010", "10001", "10001", "10001", "10010", "11100"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "10001", "11001", "10101", "10011", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};
const glyph = (ch: string) => FONT[ch === "’" ? "'" : ch.toUpperCase()] ?? FONT[" "];

const GW = 5; // glyph width in dots
const GH = 7; // glyph height in dots
const LINE_GAP = 2; // empty font rows between lines
const MAX_PITCH = 9; // spacing of the fine dot grid, in CSS px
const MIN_PITCH = 4; // below this the dots blur together

type Dot = { x: number; y: number; on: boolean };

/**
 * `label`: short text, lines separated by a newline, e.g. "09" + newline + "MAR".
 * `band`: the vertical slice (0–1) the label must stay inside. Elements inside
 * the host marked data-dm-avoid="top" / "bottom" narrow it further, so the
 * label never covers text laid over the art.
 */
export function DotMatrix({ label, active = false, band = [0.08, 0.92] }: { label: string; active?: boolean; band?: [number, number] }) {
  const [bandTop, bandBottom] = band;
  const ref = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    activeRef.current = active;
    wakeRef.current();
  }, [active]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const lines = label.split("\n");
    const host = (canvas.closest("[data-dm-host]") as HTMLElement | null) ?? canvas.parentElement!;

    let w = 0, h = 0, dpr = 1, pitch = MAX_PITCH;
    let dots: Dot[] = [];
    let p = 0;
    let hovering = false;
    const origin = { x: 0, y: 0 };
    let frame = 0;

    const build = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      if (!w || !h) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));

      // The free band between text laid over the art.
      let top = bandTop * h;
      let bottom = bandBottom * h;
      host.querySelectorAll<HTMLElement>("[data-dm-avoid]").forEach((el) => {
        const er = el.getBoundingClientRect();
        if (el.dataset.dmAvoid === "bottom") bottom = Math.min(bottom, er.top - r.top - 10);
        else top = Math.max(top, er.bottom - r.top + 10);
      });
      if (bottom - top < h * 0.18) bottom = Math.min(h, top + h * 0.18);

      // Pick the layout (two lines or one) and the dot spacing that give the
      // biggest letters. k = how many fine dots make up one pixel of the 5x7
      // font; strokes stay at least 2 dots thick when there's room, so the
      // letters read bold rather than as a thin outline.
      const fitH = (bottom - top) * 0.92;
      const fitW = w * 0.88;
      const layouts = lines.length > 1 ? [lines, [lines.join(" ")]] : [lines];
      let best = { ls: lines, cols: 1, rows: 1, k: 1, pitch: MIN_PITCH, size: 0 };
      for (const ls of layouts) {
        const cols = Math.max(...ls.map((l) => l.length)) * (GW + 1) - 1;
        const rows = ls.length * GH + (ls.length - 1) * LINE_GAP;
        for (let k = 1; k <= 6; k++) {
          const fit = Math.min(MAX_PITCH, fitH / (rows * k), fitW / (cols * k));
          if (fit < MIN_PITCH) break;
          const size = k * fit + (k >= 2 ? 1000 : 0); // prefer 2+ dot strokes
          if (size > best.size) best = { ls, cols, rows, k, pitch: fit, size };
        }
      }
      const k = best.k;
      pitch = best.pitch;
      canvas.dataset.k = String(k); // stroke thickness in dots, handy for checking

      // Text block position snapped to the grid, then one grid across the panel.
      const blockW = best.cols * k * pitch;
      const blockH = best.rows * k * pitch;
      const ox = Math.round((w - blockW) / 2 / pitch) * pitch + pitch / 2;
      const oy = Math.round(((top + bottom) / 2 - blockH / 2) / pitch) * pitch + pitch / 2;
      const lit = new Set<string>();
      best.ls.forEach((line, li) => {
        [...line].forEach((ch, ci) => {
          glyph(ch).forEach((row, gy) => {
            for (let gx = 0; gx < GW; gx++) {
              if (row[gx] !== "1") continue;
              const fx = (ci * (GW + 1) + gx) * k;
              const fy = (li * (GH + LINE_GAP) + gy) * k;
              for (let dy = 0; dy < k; dy++) for (let dx = 0; dx < k; dx++) lit.add(`${fx + dx},${fy + dy}`);
            }
          });
        });
      });
      const c0 = -Math.ceil(ox / pitch);
      const r0 = -Math.ceil(oy / pitch);
      dots = [];
      for (let gy = r0; oy + gy * pitch < h + pitch; gy++) {
        for (let gx = c0; ox + gx * pitch < w + pitch; gx++) {
          dots.push({ x: ox + gx * pitch, y: oy + gy * pitch, on: lit.has(`${gx},${gy}`) });
        }
      }
    };

    const draw = () => {
      const target = hovering || activeRef.current ? 1 : 0;
      p += (target - p) * 0.1;
      if (activeRef.current && !hovering) {
        origin.x = w / 2;
        origin.y = h / 2;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (p > 0.004) {
        const reach = p * Math.hypot(w, h) * 1.05;
        ctx.fillStyle = `rgba(11,17,25,${0.74 * Math.min(1, p * 1.4)})`;
        ctx.fillRect(0, 0, w, h);
        const litR = pitch * 0.27;
        const offR = Math.max(0.7, pitch * 0.11);
        for (const d of dots) {
          const dist = Math.hypot(d.x - origin.x, d.y - origin.y);
          if (dist > reach) continue;
          const edge = reach - dist < pitch * 3;
          if (d.on) {
            ctx.fillStyle = edge ? "#F5F8FA" : "#F4609D";
            ctx.beginPath();
            ctx.arc(d.x, d.y, litR, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = edge ? "rgba(21,149,208,0.8)" : "rgba(245,248,250,0.1)";
            ctx.beginPath();
            ctx.arc(d.x, d.y, offR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      frame = Math.abs(target - p) > 0.004 || target === 1 ? requestAnimationFrame(draw) : 0;
      if (!frame) ctx.clearRect(0, 0, w, h);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    wakeRef.current = wake;

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      origin.x = e.clientX - r.left;
      origin.y = e.clientY - r.top;
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      build(); // re-measure: the text it avoids may have changed size
      local(e);
      hovering = true;
      wake();
    };
    const move = (e: PointerEvent) => {
      if (hovering) local(e);
    };
    const leave = () => {
      hovering = false;
      wake();
    };

    const ro = new ResizeObserver(build);
    ro.observe(canvas);
    build();
    // Titles change height once web fonts load; measure again then.
    document.fonts?.ready.then(build);
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    if (activeRef.current) wake();
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, [label, bandTop, bandBottom]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
