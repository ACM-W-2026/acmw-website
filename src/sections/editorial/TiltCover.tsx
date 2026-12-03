"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

/**
 * Tilts its contents in 3D toward the pointer, with a soft glare, like holding
 * a printed magazine. Writes CSS variables directly (no React re-renders).
 * Does nothing for touch input or when the visitor prefers reduced motion.
 */
export function TiltCover({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width; // 0..1
    const y = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--ed-ry", `${((x - 0.5) * 16).toFixed(2)}deg`);
    el.style.setProperty("--ed-rx", `${((0.5 - y) * 12).toFixed(2)}deg`);
    el.style.setProperty("--ed-gx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--ed-gy", `${(y * 100).toFixed(1)}%`);
    el.dataset.active = "";
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--ed-rx", "0deg");
    el.style.setProperty("--ed-ry", "0deg");
    delete el.dataset.active;
  };

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`ed-tilt relative ${className}`}>
      {children}
      <div aria-hidden="true" className="ed-glare pointer-events-none absolute inset-0" />
    </div>
  );
}
