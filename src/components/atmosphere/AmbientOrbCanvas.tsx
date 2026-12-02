"use client";

import React, { useEffect, useRef } from "react";

interface OrbSpec {
  id: number;
  anchorX: (vw: number, size: number) => number;
  anchorY: (vh: number, size: number) => number;
  desktopSize: number;
  mobileSize: number;
  periodMs: number;
  // Waypoints matching @keyframes acmw-air-pocket-1..4 in globals.css
  frames: ReadonlyArray<{ t: number; dx: number; dy: number; scale: number; alpha: number }>;
  stops: ReadonlyArray<readonly [number, string]>;
}

const ORB_SPECS: ReadonlyArray<OrbSpec> = [
  {
    id: 0,
    anchorX: (vw, s) => vw * 0.98 - s / 2,
    anchorY: (vh, s) => -0.12 * vh + s / 2,
    desktopSize: 720,
    mobileSize: 380,
    periodMs: 10000,
    frames: [
      { t: 0, dx: 0, dy: 0, scale: 1, alpha: 0.72 },
      { t: 0.3, dx: 65, dy: -45, scale: 1.12, alpha: 0.95 },
      { t: 0.65, dx: -50, dy: 35, scale: 0.92, alpha: 0.65 },
      { t: 1, dx: 35, dy: -25, scale: 1.06, alpha: 0.88 },
    ],
    stops: [
      [0, "rgba(39, 143, 155, 0.24)"],
      [0.45 / 0.7, "rgba(21, 149, 208, 0.08)"],
      [1, "rgba(21, 149, 208, 0)"],
    ],
  },
  {
    id: 1,
    anchorX: (vw, s) => -0.12 * vw + s / 2,
    anchorY: (vh, s) => 0.28 * vh + s / 2,
    desktopSize: 840,
    mobileSize: 420,
    periodMs: 13000,
    frames: [
      { t: 0, dx: 0, dy: 0, scale: 1, alpha: 0.7 },
      { t: 0.38, dx: -70, dy: 50, scale: 1.14, alpha: 0.96 },
      { t: 0.72, dx: 55, dy: -35, scale: 0.9, alpha: 0.62 },
      { t: 1, dx: -30, dy: 25, scale: 1.05, alpha: 0.85 },
    ],
    stops: [
      [0, "rgba(21, 149, 208, 0.28)"],
      [0.45 / 0.72, "rgba(21, 149, 208, 0.08)"],
      [1, "rgba(21, 149, 208, 0)"],
    ],
  },
  {
    id: 2,
    anchorX: (vw, s) => vw * 1.1 - s / 2,
    anchorY: (vh, s) => 0.52 * vh + s / 2,
    desktopSize: 780,
    mobileSize: 400,
    periodMs: 11000,
    frames: [
      { t: 0, dx: 0, dy: 0, scale: 1, alpha: 0.75 },
      { t: 0.32, dx: 60, dy: 45, scale: 0.91, alpha: 0.6 },
      { t: 0.68, dx: -55, dy: -60, scale: 1.13, alpha: 0.95 },
      { t: 1, dx: 30, dy: -20, scale: 1.03, alpha: 0.82 },
    ],
    stops: [
      [0, "rgba(201, 108, 142, 0.22)"],
      [0.48 / 0.7, "rgba(201, 108, 142, 0.06)"],
      [1, "rgba(201, 108, 142, 0)"],
    ],
  },
  {
    id: 3,
    anchorX: (vw, s) => 0.18 * vw + s / 2,
    anchorY: (vh, s) => 0.92 * vh - s / 2,
    desktopSize: 880,
    mobileSize: 440,
    periodMs: 14000,
    frames: [
      { t: 0, dx: 0, dy: 0, scale: 1, alpha: 0.68 },
      { t: 0.45, dx: -50, dy: -45, scale: 1.11, alpha: 0.94 },
      { t: 0.8, dx: 55, dy: 50, scale: 0.92, alpha: 0.66 },
      { t: 1, dx: -20, dy: 20, scale: 1.04, alpha: 0.84 },
    ],
    stops: [
      [0, "rgba(237, 36, 122, 0.24)"],
      [0.4 / 0.68, "rgba(245, 248, 250, 0.08)"],
      [1, "rgba(245, 248, 250, 0)"],
    ],
  },
];

// Match CSS radial-gradient(circle, ...) farthest-corner falloff radii (70%, 72%, 70%, 68% * sqrt(2))
const ORB_GRADIENT_RADIUS_FRACTION = [
  0.7 * Math.SQRT2,
  0.72 * Math.SQRT2,
  0.7 * Math.SQRT2,
  0.68 * Math.SQRT2,
] as const;

function sampleKeyframes(
  frames: OrbSpec["frames"],
  elapsedMs: number,
  periodMs: number
) {
  const halfCycle = elapsedMs / periodMs;
  const cycleIndex = Math.floor(halfCycle);
  const rawPhase = halfCycle - cycleIndex;
  // alternate direction each cycle to match CSS animation: alternate
  const phase = cycleIndex % 2 === 1 ? 1 - rawPhase : rawPhase;

  for (let i = 0; i < frames.length - 1; i += 1) {
    const a = frames[i];
    const b = frames[i + 1];
    if (phase <= b.t || i === frames.length - 2) {
      const span = Math.max(0.0001, b.t - a.t);
      const u = Math.min(1, Math.max(0, (phase - a.t) / span));
      // ease-in-out cubic smoothstep
      const s = u * u * (3 - 2 * u);
      return {
        dx: a.dx + (b.dx - a.dx) * s,
        dy: a.dy + (b.dy - a.dy) * s,
        scale: a.scale + (b.scale - a.scale) * s,
        alpha: a.alpha + (b.alpha - a.alpha) * s,
      };
    }
  }
  return frames[0];
}

function createOrbSprite(stops: OrbSpec["stops"], size = 160): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const r = size / 2;
  const grad = ctx.createRadialGradient(r, r, 0, r, r, r);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function createSweepSprite(w = 256, h = 160): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  // CSS 118deg linear-gradient across normalized box
  const rad = (28 * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const cx = w / 2;
  const cy = h / 2;
  const halfLen = (w * cos + h * sin) * 0.5;
  const grad = ctx.createLinearGradient(
    cx - cos * halfLen,
    cy - sin * halfLen,
    cx + cos * halfLen,
    cy + sin * halfLen
  );
  grad.addColorStop(0.2, "rgba(39, 143, 155, 0)");
  grad.addColorStop(0.42, "rgba(39, 143, 155, 0.035)");
  grad.addColorStop(0.58, "rgba(201, 108, 142, 0.025)");
  grad.addColorStop(0.75, "rgba(201, 108, 142, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  return c;
}

export interface AmbientOrbCanvasProps {
  prefersReducedMotion: boolean;
  weightsRef: React.MutableRefObject<[number, number, number, number]>;
  layerOpacityRef: React.MutableRefObject<number>;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
}

/**
 * Consolidates the 4 ambient atmospheric depth orbs and subtle shimmer sweep into a single
 * low-resolution GPU-upscaled `<canvas>` compositor layer, eliminating per-scroll-tick CSS
 * transition churn and multi-layer full-viewport GPU overdraw.
 */
export const AmbientOrbCanvas: React.FC<AmbientOrbCanvasProps> = ({
  prefersReducedMotion,
  weightsRef,
  layerOpacityRef,
  canvasRef: externalCanvasRef,
}) => {
  const internalCanvasRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = externalCanvasRef ?? internalCanvasRef;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const orbSprites = ORB_SPECS.map((spec) => createOrbSprite(spec.stops));
    const sweepSprite = createSweepSprite();

    const CANVAS_SCALE = 0.25;
    let vw = window.innerWidth || 1440;
    let vh = window.innerHeight || 900;
    let cw = Math.max(160, Math.round(vw * CANVAS_SCALE));
    let ch = Math.max(120, Math.round(vh * CANVAS_SCALE));

    const syncDimensions = () => {
      vw = window.innerWidth || 1440;
      vh = window.innerHeight || 900;
      cw = Math.max(160, Math.round(vw * CANVAS_SCALE));
      ch = Math.max(120, Math.round(vh * CANVAS_SCALE));
      if (canvas.width !== cw) canvas.width = cw;
      if (canvas.height !== ch) canvas.height = ch;
    };
    syncDimensions();

    let lastOpacityStr = "";
    let lastDrawTime = -1000;
    let lastWeightsSignature = "";
    let clearedAtZero = false;
    let rafId = 0;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      const targetOpacity = prefersReducedMotion ? 0.4 : layerOpacityRef.current;
      const opacityStr = targetOpacity.toFixed(3);
      if (opacityStr !== lastOpacityStr) {
        canvas.style.opacity = opacityStr;
        lastOpacityStr = opacityStr;
      }

      if (targetOpacity <= 0.002) {
        if (!clearedAtZero) {
          ctx.clearRect(0, 0, cw, ch);
          clearedAtZero = true;
        }
        return;
      }
      clearedAtZero = false;

      const weights = weightsRef.current;
      const wSig = `${weights[0].toFixed(3)},${weights[1].toFixed(3)},${weights[2].toFixed(3)},${weights[3].toFixed(3)}`;
      const weightsChanged = wSig !== lastWeightsSignature;
      // Redraw immediately when scroll hue weights shift; cap idle ambient drift to ~24fps
      if (!prefersReducedMotion && !weightsChanged && now - lastDrawTime < 42) {
        return;
      }
      lastDrawTime = now;
      lastWeightsSignature = wSig;

      ctx.clearRect(0, 0, cw, ch);
      const elapsed = prefersReducedMotion ? 0 : now - startTime;
      const isDesktop = vw >= 640;

      for (let i = 0; i < ORB_SPECS.length; i += 1) {
        const spec = ORB_SPECS[i];
        const w = prefersReducedMotion ? 0.4 : weights[i];
        if (w <= 0.004) continue;

        const size = isDesktop ? spec.desktopSize : spec.mobileSize;
        const motion = prefersReducedMotion
          ? { dx: 0, dy: 0, scale: 1, alpha: 1 }
          : sampleKeyframes(spec.frames, elapsed, spec.periodMs);

        const drawRadius =
          size * 0.5 * ORB_GRADIENT_RADIUS_FRACTION[i] * motion.scale * CANVAS_SCALE;
        const cx = (spec.anchorX(vw, size) + motion.dx) * CANVAS_SCALE;
        const cy = (spec.anchorY(vh, size) + motion.dy) * CANVAS_SCALE;

        ctx.globalAlpha = Math.min(1, w * motion.alpha);
        ctx.drawImage(
          orbSprites[i],
          cx - drawRadius,
          cy - drawRadius,
          drawRadius * 2,
          drawRadius * 2
        );
      }

      // Subtle 52s alternating sweep matching .acmw-atmosphere-sweep
      const sweepHalfCycle = elapsed / 52000;
      const sweepIdx = Math.floor(sweepHalfCycle);
      const rawSweep = sweepHalfCycle - sweepIdx;
      const sweepPhase = sweepIdx % 2 === 1 ? 1 - rawSweep : rawSweep;
      const sweepEase = sweepPhase * sweepPhase * (3 - 2 * sweepPhase);
      const sweepScale = prefersReducedMotion ? 1 : 1 + 0.035 * sweepEase;
      const sweepDx = prefersReducedMotion ? 0 : (-0.011 + 0.022 * sweepEase) * cw;
      const sweepDy = prefersReducedMotion ? 0 : (0.002 - 0.004 * sweepEase) * ch;
      const sw = cw * sweepScale;
      const sh = ch * sweepScale;

      ctx.globalAlpha = 0.6;
      ctx.drawImage(
        sweepSprite,
        (cw - sw) * 0.5 + sweepDx,
        (ch - sh) * 0.5 + sweepDy,
        sw,
        sh
      );
      ctx.globalAlpha = 1;
    };

    const handleResize = () => {
      syncDimensions();
      lastDrawTime = -1000;
      drawFrame(performance.now());
    };
    window.addEventListener("resize", handleResize);

    if (prefersReducedMotion) {
      drawFrame(performance.now());
      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }

    const tick = (now: number) => {
      if (!document.hidden) {
        drawFrame(now);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    drawFrame(performance.now());
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion, weightsRef, layerOpacityRef, canvasRef]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="ambient-orbs-canvas"
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none mix-blend-screen"
      style={{
        opacity: prefersReducedMotion ? 0.4 : 0,
      }}
    />
  );
};
