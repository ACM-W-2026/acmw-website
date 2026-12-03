"use client";

import { useEffect, useRef } from "react";

/*
 * Dot-matrix reveal: an LED-style grid that sweeps out from the pointer and
 * spells a short label (e.g. "12 / JAN") in lit dots. Triggered by hovering
 * the nearest [data-dm-host] ancestor, or by the `active` prop (the reel sets
 * it while it's being dragged). Decorative only; the same text is in the
 * page as real HTML. Off for reduced motion and touch-only hover.
 */
/** `label`: short text, lines separated by "
", e.g. "12
JAN". */
export function DotMatrix({ label, active = false }: { label: string; active?: boolean }) {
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

    const GAP = 9;
    let w = 0, h = 0, dpr = 1, cols = 0, rows = 0;
    let mask: Uint8Array = new Uint8Array(0);
    let p = 0;
    let hovering = false;
    const origin = { x: 0, y: 0 };
    let frame = 0;

    const build = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      cols = Math.floor(w / GAP);
      rows = Math.floor(h / GAP);
      // Render the label at one pixel per dot, then read which dots are "on".
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      const longest = Math.max(...lines.map((l) => l.length), 1);
      const size = Math.min((rows * 0.62) / lines.length, (cols * 0.92) / (longest * 0.62));
      o.fillStyle = "#fff";
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.font = `800 ${size}px ui-monospace, "JetBrains Mono", Consolas, monospace`;
      // Sit a little above centre, clear of the title text at the bottom of panels.
      lines.forEach((line, i) => o.fillText(line, cols / 2, rows * 0.4 + (i - (lines.length - 1) / 2) * size * 1.02));
      const data = o.getImageData(0, 0, cols, rows).data;
      mask = new Uint8Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) mask[i] = data[i * 4 + 3] > 110 ? 1 : 0;
    };

    const draw = () => {
      const target = hovering || activeRef.current ? 1 : 0;
      p += (target - p) * 0.09;
      if (activeRef.current && !hovering) {
        origin.x = w / 2;
        origin.y = h / 2;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (p > 0.004) {
        const reach = p * Math.hypot(w, h) * 1.05;
        ctx.fillStyle = `rgba(11,17,25,${0.62 * Math.min(1, p * 1.4)})`;
        ctx.fillRect(0, 0, w, h);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = c * GAP + GAP / 2 + (w - cols * GAP) / 2;
            const y = r * GAP + GAP / 2 + (h - rows * GAP) / 2;
            const d = Math.hypot(x - origin.x, y - origin.y);
            if (d > reach) continue;
            const on = mask[r * cols + c] === 1;
            const edge = reach - d < 28;
            if (on) {
              ctx.fillStyle = edge ? "#F5F8FA" : "#F4609D";
              ctx.beginPath();
              ctx.arc(x, y, 2.1, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillStyle = edge ? "rgba(21,149,208,0.75)" : "rgba(245,248,250,0.09)";
              ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
            }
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
  }, [label]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
