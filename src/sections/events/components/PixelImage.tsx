"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * A photo with a "pixel lens": under a mouse pointer, the image breaks into
 * squares sampled from the photo itself, sized by distance from the cursor,
 * and the lens follows the pointer and dissolves when it leaves.
 *
 * The real <img> (with alt text) is always rendered; the canvas is a
 * decorative overlay. Skipped for touch and reduced-motion visitors.
 */
const POSITIONED = /(^|\s)(absolute|relative|fixed)(\s|$)/;

export function PixelImage({
  src,
  alt,
  width,
  height,
  sizes,
  focus = "50% 50%",
  priority = false,
  className = "",
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  focus?: string;
  priority?: boolean;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!wrap || !canvas || !img) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const CELL = 12; // css px per pixel square
    const RADIUS = 150; // css px lens radius
    let frame = 0;
    let running = false;
    let hovering = false;
    let strength = 0;
    let w = 0, h = 0, dpr = 1, cols = 0, rows = 0;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let small: HTMLCanvasElement | null = null;
    let colors: Uint8ClampedArray | null = null;

    const [fx, fy] = focus.split(" ").map((v) => parseFloat(v) / 100);

    // Sample the photo at one pixel per cell, matching object-fit: cover + focus.
    const prepare = () => {
      const r = wrap.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      cols = Math.ceil(w / CELL);
      rows = Math.ceil(h / CELL);
      if (!img.complete || !img.naturalWidth) return false;
      small = small ?? document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const sctx = small.getContext("2d", { willReadFrequently: true });
      if (!sctx) return false;
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const k = cols / w;
      sctx.imageSmoothingQuality = "high";
      sctx.drawImage(img, (w - dw) * (fx || 0.5) * k, (h - dh) * (fy || 0.5) * k, dw * k, dh * k);
      try {
        colors = sctx.getImageData(0, 0, cols, rows).data;
      } catch {
        colors = null; // tainted canvas: just skip the effect
      }
      return colors !== null;
    };

    const draw = (t: number) => {
      strength += ((hovering ? 1 : 0) - strength) * 0.12;
      mouse.x += (mouse.tx - mouse.x) * 0.2;
      mouse.y += (mouse.ty - mouse.y) * 0.2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (colors && strength > 0.005) {
        const c0 = Math.max(0, Math.floor((mouse.x - RADIUS) / CELL));
        const c1 = Math.min(cols - 1, Math.ceil((mouse.x + RADIUS) / CELL));
        const r0 = Math.max(0, Math.floor((mouse.y - RADIUS) / CELL));
        const r1 = Math.min(rows - 1, Math.ceil((mouse.y + RADIUS) / CELL));
        for (let r = r0; r <= r1; r++) {
          for (let c = c0; c <= c1; c++) {
            const cx = c * CELL + CELL / 2;
            const cy = r * CELL + CELL / 2;
            const d = Math.hypot(cx - mouse.x, cy - mouse.y);
            // a gently rippling edge keeps the lens alive while still
            const edge = RADIUS * (0.86 + 0.14 * Math.sin(t / 380 + (c + r) * 0.7));
            const f = Math.max(0, 1 - d / edge) * strength;
            if (f <= 0.02) continue;
            const i = (r * cols + c) * 4;
            const s = CELL * (0.35 + 0.65 * Math.min(1, f * 1.6));
            ctx.globalAlpha = Math.min(1, f * 1.8);
            ctx.fillStyle = `rgb(${colors[i]},${colors[i + 1]},${colors[i + 2]})`;
            ctx.fillRect(cx - s / 2, cy - s / 2, s, s);
          }
        }
        ctx.globalAlpha = 1;
      }

      if (hovering || strength > 0.005) {
        frame = requestAnimationFrame(draw);
      } else {
        running = false;
        ctx.clearRect(0, 0, w, h);
      }
    };

    const start = () => {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(draw);
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!prepare()) return;
      const r = wrap.getBoundingClientRect();
      mouse.x = mouse.tx = e.clientX - r.left;
      mouse.y = mouse.ty = e.clientY - r.top;
      hovering = true;
      start();
    };
    const onMove = (e: PointerEvent) => {
      if (!hovering) return;
      const r = wrap.getBoundingClientRect();
      mouse.tx = e.clientX - r.left;
      mouse.ty = e.clientY - r.top;
    };
    const onLeave = () => {
      hovering = false;
    };

    // Listen on the surrounding card when there is one (its stretched link
    // sits above the image); positions are still measured against the image.
    const host = (wrap.closest("[data-pixel-host]") as HTMLElement | null) ?? wrap;
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [focus]);

  return (
    // The caller sets positioning (e.g. "absolute inset-0" to fill a box, or
    // "relative aspect-square"); defaulting both would let `relative` win.
    <div ref={wrapRef} className={`overflow-hidden ${POSITIONED.test(className) ? "" : "relative"} ${className}`}>
      <Image
        ref={imgRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        priority={priority}
        className="size-full object-cover"
        style={{ objectPosition: focus }}
      />
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
    </div>
  );
}
