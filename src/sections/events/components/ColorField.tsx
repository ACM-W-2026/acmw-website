"use client";

import { useEffect, useRef } from "react";

/**
 * Cursor-driven colour for the whole section. Writes three CSS variables on
 * the section root, at most once per frame:
 *   --ev-mx / --ev-my  pointer position (px, viewport)
 *   --ev-mix          0%–100%: blue on the left half, pink on the right
 * events.css turns these into a soft light under the cursor and an accent
 * colour (--ev-accent) that slides from ACM-W blue to ACM-W pink, used by
 * every hover state. Touch devices and reduced-motion visitors get the
 * static accent.
 */
export function ColorField() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current?.closest(".ev-root") as HTMLElement | null;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    let x = 0, y = 0;
    const apply = () => {
      frame = 0;
      root.style.setProperty("--ev-mx", `${x}px`);
      root.style.setProperty("--ev-my", `${y}px`);
      // Steep S-curve: blue across the left, pink across the right, a quick
      // crossover in the middle, so the brand colours never blur into purple
      // (handbook p. 6).
      const t = x / window.innerWidth;
      const mix = 1 / (1 + Math.exp(-(t - 0.5) * 16));
      root.style.setProperty("--ev-mix", `${Math.round(mix * 100)}%`);
      root.dataset.lit = "true";
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      root.dataset.lit = "false";
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <div ref={ref} aria-hidden className="ev-field pointer-events-none fixed inset-0 -z-10" />;
}
