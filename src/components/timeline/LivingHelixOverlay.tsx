"use client";

import React, { useEffect, useRef } from "react";
import { createAcmwEmblemCanvas } from "../emblem/acmwEmblemSource";
import {
  DotMatrixSimulation,
  DotSpriteAtlas,
  renderDotMatrix,
  type DotMatrixPointer,
} from "../emblem/dotMatrixPhysics";

export interface CenterlineSample {
  progress: number;
  x: number;
  y: number;
}

/** Shared arc-length sampling: the canvas tip and station anchors must use the same point. */
export function sampleCenterlineAtProgress(
  samples: readonly CenterlineSample[],
  progress: number
): { x: number; y: number } {
  if (samples.length === 0) return { x: 0, y: 0 };
  if (progress <= samples[0].progress) return samples[0];
  const last = samples[samples.length - 1];
  if (progress >= last.progress) return last;

  let low = 0;
  let high = samples.length - 1;
  while (high - low > 1) {
    const mid = (low + high) >> 1;
    if (samples[mid].progress < progress) low = mid;
    else high = mid;
  }
  const a = samples[low];
  const b = samples[high];
  const span = Math.max(0.0001, b.progress - a.progress);
  const t = (progress - a.progress) / span;
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

export interface MilestoneColorStop {
  id: string;
  anchorProgress: number;
  anchorY: number;
  color: string;
}

export interface LivingHelixOverlayProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
  historyProgressRef: React.MutableRefObject<number>;
  cameraWorldOffsetRef?: React.MutableRefObject<number>;
  centerlineSamples: CenterlineSample[];
  milestoneStops: MilestoneColorStop[];
  viewBoxWidth: number;
  responsiveScaleY?: number;
  prefersReducedMotion: boolean;
  renderStrobeInCanvas?: boolean;
}

interface OriginMote {
  angle: number;
  radius: number;
  size: number;
  bucket: number;
  targetX: number;
  targetY: number;
  alpha: number;
  speed: number;
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): RgbColor {
  let clean = hex.replace("#", "");
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function lerpRgb(a: RgbColor, b: RgbColor, t: number): RgbColor {
  const k = Math.min(1, Math.max(0, t));
  return {
    r: Math.round(a.r + (b.r - a.r) * k),
    g: Math.round(a.g + (b.g - a.g) * k),
    b: Math.round(a.b + (b.b - a.b) * k),
  };
}

function rgbString(c: RgbColor, alpha: number): string {
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha.toFixed(3)})`;
}

const GOLD_RGB: RgbColor = { r: 255, g: 215, b: 0 };
const BLUE_RGB: RgbColor = { r: 21, g: 149, b: 208 };
const SKY_RGB: RgbColor = { r: 56, g: 189, b: 248 };
const PINK_RGB: RgbColor = { r: 237, g: 36, b: 122 };
const EMBLEM_BUCKET_COLORS: readonly RgbColor[] = [
  { r: 237, g: 36, b: 122 },  // 0: ACM-W Pink (#ED247A) — diamond ribs & inner W
  { r: 21, g: 149, b: 208 },  // 1: ACM-W Blue (#1595D0) — upper chevron
  { r: 56, g: 189, b: 248 },  // 2: Sky Highlight (#38BDF8) — apex crystal & chevron rim
  { r: 39, g: 143, b: 155 },  // 3: Ocean Teal (#278F9B) — harmonic outer ring
  { r: 245, g: 248, b: 250 }, // 4: Soft Pearl (#F5F8FA) — SSN ACM-W wordmark core
  { r: 255, g: 215, b: 0 },   // 5: Warm Gold (#FFD700) — origin spark ignition
];

function sampleEmblemTarget(idx: number): { bucket: number; targetX: number; targetY: number } {
  const mod = idx % 25;
  const jitter = ((idx * 17) % 7) - 3;
  // 9/25 (36%) Pink ribs & inner W arms
  if (mod < 9) {
    const t = mod / 8;
    if (mod < 6) {
      // Lower diamond ribs: (-31,4)->(-11,24)->(-4,16)->(4,24)->(31,4)
      const u = mod / 5;
      const x = -31 + u * 62;
      const y = 4 + Math.sin(u * Math.PI) * 18;
      return { bucket: 0, targetX: x, targetY: y + jitter * 0.4 };
    }
    // Crossed W arms
    const side = mod % 2 === 0 ? -1 : 1;
    return { bucket: 0, targetX: side * (2 + t * 8), targetY: 7 + t * 10 };
  }
  // 8/25 (32%) Blue chevron & apex
  if (mod < 17) {
    if (mod < 14) {
      const u = (mod - 9) / 4;
      const x = -31 + u * 62;
      const y = -4 - (1 - Math.abs(u * 2 - 1)) * 31;
      return { bucket: 1, targetX: x, targetY: y + jitter * 0.4 };
    }
    // Bottom apex crystal
    const u = (mod - 14) / 2;
    return { bucket: 2, targetX: (u - 0.5) * 12, targetY: 28 + (1 - Math.abs(u - 0.5)) * 10 };
  }
  // 3/25 (12%) Ocean Teal harmonic ring
  if (mod < 20) {
    const a = ((mod - 17) / 3) * Math.PI * 2 + 0.4;
    return { bucket: 3, targetX: Math.cos(a) * 18, targetY: Math.sin(a) * 14 };
  }
  // 5/25 (20%) Pearl wordmark & Gold ignition core
  const bucket = mod >= 23 ? 5 : 4;
  return { bucket, targetX: (mod - 22) * 5, targetY: -1 + jitter * 0.5 };
}

/**
 * Viewport-scoped 2D Canvas overlay porting the LivingThreadAwakening prototype:
 * - Celestial motes converging into the vector ACM-W emblem at timeline origin
 * - Continuously rotating, depth-cued dual-strand helix with streaming pulses
 * - Smooth per-pioneer chromatic interpolation synchronized to historyProgressRef
 */
export const LivingHelixOverlay: React.FC<LivingHelixOverlayProps> = ({
  stageRef,
  historyProgressRef,
  cameraWorldOffsetRef,
  centerlineSamples,
  milestoneStops,
  viewBoxWidth,
  responsiveScaleY,
  prefersReducedMotion,
  renderStrobeInCanvas = false,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const motesRef = useRef<OriginMote[]>([]);

  // Initialize deterministic wide deep-space origin motes once
  if (motesRef.current.length === 0) {
    const motes: OriginMote[] = [];
    for (let i = 0; i < 90; i += 1) {
      const goldenRatioAngle = i * 2.39996323;
      const dist = 48 + ((i * 53) % 240);
      const { bucket, targetX, targetY } = sampleEmblemTarget(i);
      motes.push({
        angle: goldenRatioAngle,
        radius: dist,
        size: 0.95 + ((i * 13) % 10) * 0.16,
        bucket,
        targetX,
        targetY,
        alpha: 0.38 + ((i * 19) % 10) * 0.055,
        speed: 0.25 + ((i * 7) % 10) * 0.05,
      });
    }
    motesRef.current = motes;
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    const stageEl = stageRef.current;
    if (!canvas || !wrapper || !stageEl || centerlineSamples.length < 2) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parsedStops = milestoneStops.map((s) => ({
      ...s,
      rgb: hexToRgb(s.color),
    }));

    let animId = 0;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let stageTopDocPx = 0;
    let wrapperLeftPx = 0;
    let stageWidthPx = wrapper.clientWidth || 1000;
    let viewportH = window.innerHeight || 900;
    let dpr = Math.min(window.devicePixelRatio || 1, stageWidthPx < 640 ? 1.25 : 1.5);
    const startTime = performance.now();
    let prevFrameMs = startTime;

    const measureLayout = () => {
      const rect = stageEl.getBoundingClientRect();
      const wrapRect = wrapper.getBoundingClientRect();
      stageTopDocPx = rect.top + window.scrollY;
      wrapperLeftPx = wrapRect.left;
      stageWidthPx = Math.max(1, wrapper.clientWidth || rect.width || 1000);
      viewportH = Math.max(1, window.innerHeight || 900);
      dpr = Math.min(window.devicePixelRatio || 1, stageWidthPx < 640 ? 1.25 : 1.5);
      const targetCw = Math.round(stageWidthPx * dpr);
      const targetCh = Math.round(viewportH * dpr);
      if (canvas.width !== targetCw || canvas.height !== targetCh) {
        canvas.width = targetCw;
        canvas.height = targetCh;
      }
    };

    measureLayout();

    // Pre-bake restrained crisp aura sprites (low haze so HD dot-matrix emblem stays razor sharp)
    const makeCoreSprite = () => {
      const c = document.createElement("canvas");
      c.width = 160;
      c.height = 160;
      const octx = c.getContext("2d");
      if (octx) {
        const g = octx.createRadialGradient(80, 80, 1, 80, 80, 80);
        g.addColorStop(0, "rgba(255, 250, 232, 0.56)");
        g.addColorStop(0.26, "rgba(237, 36, 122, 0.24)");
        g.addColorStop(0.56, "rgba(56, 189, 248, 0.18)");
        g.addColorStop(0.84, "rgba(39, 143, 155, 0.06)");
        g.addColorStop(1, "rgba(4, 7, 12, 0)");
        octx.fillStyle = g;
        octx.fillRect(0, 0, 160, 160);
      }
      return c;
    };
    const makeHaloSprite = () => {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      const octx = c.getContext("2d");
      if (octx) {
        const g = octx.createRadialGradient(128, 128, 12, 128, 128, 128);
        g.addColorStop(0, "rgba(255, 244, 224, 0.16)");
        g.addColorStop(0.36, "rgba(237, 36, 122, 0.16)");
        g.addColorStop(0.64, "rgba(21, 149, 208, 0.18)");
        g.addColorStop(0.86, "rgba(39, 143, 155, 0.06)");
        g.addColorStop(1, "rgba(4, 7, 12, 0)");
        octx.fillStyle = g;
        octx.fillRect(0, 0, 256, 256);
      }
      return c;
    };

    const coreIgniteSprite = makeCoreSprite();
    const emblemHaloSprite = makeHaloSprite();

    // High-definition interactive particle dot-matrix simulation for converged SSN ACM-W logo on /
    const EMBLEM_STAGE_PX = 280;
    const EMBLEM_RENDER_SCALE_RATIO = 0.5;
    const emblemSampleRes = EMBLEM_STAGE_PX * 2;
    const emblemRawCanvas = createAcmwEmblemCanvas(emblemSampleRes, 0, 1.58, false);
    const emblemRawCtx = emblemRawCanvas.getContext("2d");
    const emblemAtlas = new DotSpriteAtlas();
    const emblemDotSim = emblemRawCtx
      ? DotMatrixSimulation.fromRgbaBuffer(
          emblemRawCtx.getImageData(0, 0, emblemSampleRes, emblemSampleRes).data,
          emblemSampleRes,
          emblemSampleRes,
          {
            width: EMBLEM_STAGE_PX,
            height: EMBLEM_STAGE_PX,
            spacing: stageWidthPx < 640 ? 1.8 : 1.38,
            alphaThreshold: 22,
            forceRadius: 74,
            forceStrength: 2700,
            springStiffness: 155,
            dampingPerSec: 0.014,
            maxDisplacement: 54,
            dotScale: 1.08,
            sharpCore: true,
          }
        )
      : null;

    if (emblemDotSim) {
      wrapper.dataset.emblemCount = String(emblemDotSim.count);
      wrapper.dataset.emblemState = "resting";
      wrapper.dataset.emblemEnergy = "0.00";
    }

    let lastEmblemScreenX = stageWidthPx * 0.5;
    let lastEmblemDrawY = -999;
    let lastEmblemScale = 1.18;
    let lastEmblemAlpha = 0;
    let lastPointerTime = 0;
    const emblemPointer: DotMatrixPointer = {
      active: false,
      pressing: false,
      x: EMBLEM_STAGE_PX * 0.5,
      y: EMBLEM_STAGE_PX * 0.5,
      vx: 0,
      vy: 0,
      prevX: EMBLEM_STAGE_PX * 0.5,
      prevY: EMBLEM_STAGE_PX * 0.5,
    };

    // Pre-allocated typed buffers for zero-GC helical frame sweeps
    let capPts = 320;
    let bufCenterX = new Float32Array(capPts);
    let bufWarpX = new Float32Array(capPts);
    let bufWeftX = new Float32Array(capPts);
    let bufY = new Float32Array(capPts);
    let bufDepth = new Float32Array(capPts);
    let bufPulse = new Float32Array(capPts);
    const ensurePtCapacity = (needed: number) => {
      if (needed <= capPts) return;
      capPts = Math.max(needed + 64, capPts * 2);
      bufCenterX = new Float32Array(capPts);
      bufWarpX = new Float32Array(capPts);
      bufWeftX = new Float32Array(capPts);
      bufY = new Float32Array(capPts);
      bufDepth = new Float32Array(capPts);
      bufPulse = new Float32Array(capPts);
    };

    const resizeObs =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => measureLayout())
        : null;

    if (emblemDotSim) {
      wrapper.dataset.emblemCount = String(emblemDotSim.count);
      wrapper.dataset.emblemState = "resting";
      wrapper.dataset.emblemEnergy = "0.00";
    }
    resizeObs?.observe(stageEl);
    resizeObs?.observe(wrapper);

    const resolveActiveColor = (progress: number): RgbColor => {
      if (parsedStops.length === 0) return BLUE_RGB;
      if (progress <= parsedStops[0].anchorProgress) return parsedStops[0].rgb;
      for (let i = 1; i < parsedStops.length; i += 1) {
        const prev = parsedStops[i - 1];
        const next = parsedStops[i];
        if (progress <= next.anchorProgress) {
          const span = Math.max(0.0001, next.anchorProgress - prev.anchorProgress);
          return lerpRgb(prev.rgb, next.rgb, (progress - prev.anchorProgress) / span);
        }
      }
      return parsedStops[parsedStops.length - 1].rgb;
    };

    const drawFrame = (now: number) => {
      const w = stageWidthPx;
      const h = viewportH;
      const dt = Math.min(0.033, Math.max(0.004, (now - prevFrameMs) * 0.001));
      prevFrameMs = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const progress = prefersReducedMotion
        ? 1
        : Math.min(1, Math.max(0, historyProgressRef.current));
      const elapsedSec = prefersReducedMotion ? 0 : (now - startTime) * 0.001;
      const scrollOffsetInStage =
        !prefersReducedMotion && cameraWorldOffsetRef
          ? cameraWorldOffsetRef.current
          : window.scrollY - stageTopDocPx;

      // Match SVG preserveAspectRatio="xMidYMin meet" on desktop or stretched on responsive
      const scaleX = w / viewBoxWidth;
      const scaleY = responsiveScaleY ?? scaleX;
      const originSvg = centerlineSamples[0];
      const originScreenX = originSvg.x * scaleX;
      const originScreenY = originSvg.y * scaleY - scrollOffsetInStage;

      // -------------------------------------------------------------------
      // 1. Stars Implode -> Birth Radiant SSN ACM-W Emblem
      // 0.002 -> 0.032: Stars spiral inward into a bright focal core (logo hidden).
      // 0.028 -> 0.044: Birth flare & glowing vector SSN ACM-W diamond emerges
      //                 as if forged from the converged starlight.
      // 0.048+: Dual-strand helical thread ignites downward from logo apex.
      // -------------------------------------------------------------------
      const emblemFade = prefersReducedMotion
        ? 0.92
        : Math.max(0, Math.min(1, 1 - (progress - 0.064) / 0.032));

      // Lock emblem strictly above the trunk origin (M 500 350) in world space so its
      // bottom apex meets originScreenY directly and the thread never cuts through it.
      const emblemDrawY = originScreenY - 64;

      if (emblemFade > 0.01 && emblemDrawY > -220 && emblemDrawY < h + 220) {
        const convergence = prefersReducedMotion
          ? 1
          : Math.min(1, Math.max(0, (progress - 0.002) / 0.030));
        // Stars accelerate inward to a tight birth singularity rather than stopping in a wide ring
        const tighten = Math.pow(1 - convergence, 1.35);
        // Logo materializes fluidly from converged stars without blurry flare scale bounce
        const birthProgress = prefersReducedMotion
          ? 1
          : Math.min(1, Math.max(0, (progress - 0.024) / 0.018));
        const emblemAlpha = birthProgress * emblemFade;
        const birthFlare = prefersReducedMotion
          ? 0
          : Math.sin(Math.min(1, Math.max(0, (progress - 0.024) / 0.020)) * Math.PI);

        // Motes converge cleanly into crisp particle positions and dissipate smoothly
        const moteDissipate = prefersReducedMotion
          ? 0
          : Math.max(0, Math.min(1, (progress - 0.032) / 0.014));

        const emblemScale = 1.24 + birthProgress * 0.22;
        const structSnap = Math.pow(convergence, 1.3);

        ctx.save();
        for (let b = 0; b < EMBLEM_BUCKET_COLORS.length; b += 1) {
          const c = EMBLEM_BUCKET_COLORS[b];
          const baseMoteAlpha =
            (0.68 + convergence * 0.45) * (1 - moteDissipate) * emblemFade;
          if (baseMoteAlpha <= 0.02) continue;
          ctx.fillStyle = rgbString(c, Math.min(1, baseMoteAlpha * 0.88));
          ctx.beginPath();
          for (const mote of motesRef.current) {
            if (mote.bucket !== b) continue;
            const orbitAngle =
              mote.angle +
              elapsedSec * mote.speed * (1 + convergence * 1.4) +
              convergence * 1.65;
            const dist = mote.radius * tighten * 0.96;
            const spiralX = originScreenX + Math.cos(orbitAngle) * dist * 1.18;
            const spiralY = emblemDrawY + Math.sin(orbitAngle) * dist * 0.78;
            const destX = originScreenX + mote.targetX * emblemScale;
            const destY = emblemDrawY + mote.targetY * emblemScale;
            const mx = spiralX + (destX - spiralX) * structSnap;
            const my = spiralY + (destY - spiralY) * structSnap;
            const r = Math.max(0.75, mote.size * (0.95 - convergence * 0.2));
            ctx.moveTo(mx + r, my);
            ctx.arc(mx, my, r, 0, Math.PI * 2);
          }
          ctx.fill();
        }

        // Restrained focal ignition core as converging stars coalesce
        if (!prefersReducedMotion && convergence > 0.45 && moteDissipate < 0.98 && emblemFade > 0.05) {
          const coreStrength =
            Math.min(1, (convergence - 0.45) / 0.55) * (1 - moteDissipate) * 0.72 * emblemFade;
          const coreRadius = 24 + birthFlare * 24;
          ctx.globalAlpha = coreStrength;
          ctx.drawImage(
            coreIgniteSprite,
            originScreenX - coreRadius,
            emblemDrawY - coreRadius,
            coreRadius * 2,
            coreRadius * 2
          );
          ctx.globalAlpha = 1;
        }

        lastEmblemScreenX = originScreenX;
        lastEmblemDrawY = emblemDrawY;
        lastEmblemScale = emblemScale;
        lastEmblemAlpha = emblemAlpha;

        if (emblemAlpha > 0.02) {
          ctx.save();
          ctx.translate(originScreenX, emblemDrawY);
          const auraRadius = 92 + birthFlare * 18;
          ctx.globalAlpha = Math.min(0.46, emblemAlpha * (0.36 + birthFlare * 0.14));
          ctx.drawImage(
            emblemHaloSprite,
            -auraRadius,
            -auraRadius,
            auraRadius * 2,
            auraRadius * 2
          );
          ctx.restore();

          if (emblemDotSim) {
            let emblemEnergy = 0;
            if (!prefersReducedMotion) {
              emblemPointer.vx *= 0.84;
              emblemPointer.vy *= 0.84;
              emblemEnergy = emblemDotSim.step(dt, emblemPointer);
              emblemPointer.prevX = emblemPointer.x;
              emblemPointer.prevY = emblemPointer.y;
            }
            const dotRenderScale = emblemScale * EMBLEM_RENDER_SCALE_RATIO;
            const halfStage = EMBLEM_STAGE_PX * 0.5 * dotRenderScale;
            renderDotMatrix(
              ctx,
              emblemDotSim,
              emblemAtlas,
              dpr,
              originScreenX - halfStage,
              emblemDrawY - halfStage,
              dotRenderScale,
              emblemAlpha
            );
            wrapper.dataset.emblemCount = String(emblemDotSim.count);
            wrapper.dataset.emblemState = emblemDotSim.isSettled() ? "resting" : "active";
            wrapper.dataset.emblemEnergy = emblemEnergy.toFixed(2);
            wrapper.dataset.emblemX = (wrapperLeftPx + originScreenX).toFixed(1);
            wrapper.dataset.emblemY = emblemDrawY.toFixed(1);
          }
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      } else {
        lastEmblemAlpha = 0;
      }

      // -------------------------------------------------------------------
      // 2. Rotating Dual-Strand Helical Thread (Viewport Slice Only)
      // Spawns ONLY after progress > 0.048 (after stars converge & birth logo)
      // -------------------------------------------------------------------
      const threadStartProgress = 0.048;
      const threadProgress = prefersReducedMotion
        ? 1
        : Math.max(0, (progress - threadStartProgress) / (1 - threadStartProgress));
      if (threadProgress > 0.002) {
        const sparkSvg = sampleCenterlineAtProgress(centerlineSamples, threadProgress);
        const sparkScreenY = sparkSvg.y * scaleY - scrollOffsetInStage;
        // Local CSS pixels, not device pixels: browser regression tests compare
        // the actual canvas endpoint with the station's SVG screen position.
        const tipX = (sparkSvg.x * scaleX).toFixed(2);
        const tipY = sparkScreenY.toFixed(2);
        if (canvas.dataset.threadTipX !== tipX) canvas.dataset.threadTipX = tipX;
        if (canvas.dataset.threadTipY !== tipY) canvas.dataset.threadTipY = tipY;
        const visibleTopScreenY = Math.max(originScreenY, -36);
        const visibleBottomScreenY = Math.min(sparkScreenY, h + 36);

        if (visibleBottomScreenY > visibleTopScreenY + 4) {
          const activeRgb = resolveActiveColor(threadProgress);
          const originBlend = Math.min(1, threadProgress / 0.06);
          const blueStrandRgb = lerpRgb(GOLD_RGB, BLUE_RGB, originBlend);
          const pinkStrandRgb = lerpRgb(GOLD_RGB, PINK_RGB, originBlend);
          const amplitudePx = Math.min(17.5, 16.5 * scaleX);
          const freq = 0.033;
          const rotationPhase = prefersReducedMotion ? 0 : elapsedSec * 2.55;
          const pulsePhase = prefersReducedMotion ? 0 : elapsedSec * 4.4;
          const stepPx = w < 640 ? 6 : 5;
          const estPts = Math.ceil((visibleBottomScreenY - visibleTopScreenY) / stepPx) + 4;
          ensurePtCapacity(estPts);

          // Advance monotonically along centerlineSamples instead of O(log N) binary search per step
          let segIdx = 0;
          const lastSampleIdx = centerlineSamples.length - 1;
          const initialSvgY = (visibleTopScreenY + scrollOffsetInStage) / scaleY;
          if (initialSvgY > centerlineSamples[0].y) {
            let low = 0;
            let high = lastSampleIdx;
            while (high - low > 1) {
              const mid = (low + high) >> 1;
              if (centerlineSamples[mid].y < initialSvgY) low = mid;
              else high = mid;
            }
            segIdx = low;
          }

          let ptCount = 0;
          for (let sy = visibleTopScreenY; sy <= visibleBottomScreenY; sy += stepPx) {
            const worldYpx = sy + scrollOffsetInStage;
            const svgY = worldYpx / scaleY;
            while (segIdx < lastSampleIdx - 1 && centerlineSamples[segIdx + 1].y < svgY) {
              segIdx += 1;
            }
            let sampledSvgX: number;
            if (svgY <= centerlineSamples[0].y) {
              sampledSvgX = centerlineSamples[0].x;
            } else if (svgY >= centerlineSamples[lastSampleIdx].y) {
              sampledSvgX = centerlineSamples[lastSampleIdx].x;
            } else {
              const a = centerlineSamples[segIdx];
              const b = centerlineSamples[segIdx + 1];
              const span = Math.max(0.0001, b.y - a.y);
              sampledSvgX = a.x + ((b.x - a.x) * (svgY - a.y)) / span;
            }
            const centerX = sampledSvgX * scaleX;

            const distFromOrigin = Math.max(0, sy - originScreenY);
            const distFromTip = Math.max(0, sparkScreenY - sy);
            const originTaper = Math.sin(Math.min(1, distFromOrigin / 42) * Math.PI * 0.5);
            const tipTaper = Math.sin(Math.min(1, distFromTip / 55) * Math.PI * 0.5);

            // Pinch cleanly through every milestone anchor node
            let anchorTaper = 1;
            for (let si = 0; si < parsedStops.length; si += 1) {
              const distA = Math.abs(svgY - parsedStops[si].anchorY);
              if (distA < 36) {
                anchorTaper = Math.min(
                  anchorTaper,
                  Math.sin((distA / 36) * Math.PI * 0.5)
                );
              }
            }

            const phase = svgY * freq - rotationPhase;
            const offset = Math.sin(phase) * amplitudePx * originTaper * tipTaper * anchorTaper;
            const depth = Math.cos(phase); // [-1..1] continuous front/back 3D cue
            const pulse = (Math.sin(svgY * 0.036 - pulsePhase) + 1) * 0.5;

            bufCenterX[ptCount] = centerX;
            bufWarpX[ptCount] = centerX + offset;
            bufWeftX[ptCount] = centerX - offset;
            bufY[ptCount] = sy;
            bufDepth[ptCount] = depth;
            bufPulse[ptCount] = pulse;
            ptCount += 1;
          }

          if (ptCount >= 2) {
            const sparkX = sparkSvg.x * scaleX;
            bufCenterX[ptCount] = sparkX;
            bufWarpX[ptCount] = sparkX;
            bufWeftX[ptCount] = sparkX;
            bufY[ptCount] = sparkScreenY;
            bufDepth[ptCount] = 1;
            bufPulse[ptCount] = 1;
            ptCount += 1;

            if (renderStrobeInCanvas) {
              // Draw forward flow rays & streaming light strobes in viewport canvas space,
              // eliminating the 10,500px SVG reveal <mask> and full-page CSS dashoffset repaints.
              const distFromOriginPx =
                visibleTopScreenY + scrollOffsetInStage - originSvg.y * scaleY;
              ctx.save();
              ctx.lineCap = "round";
              ctx.lineJoin = "round";
              ctx.beginPath();
              ctx.moveTo(bufCenterX[0], bufY[0]);
              for (let i = 1; i < ptCount; i += 1) {
                ctx.lineTo(bufCenterX[i], bufY[i]);
              }

              const rayAlpha = prefersReducedMotion ? 0.18 : Math.min(0.22, threadProgress * 0.6);
              if (rayAlpha > 0.01) {
                ctx.setLineDash([28 * scaleY, 520 * scaleY]);
                ctx.lineDashOffset =
                  distFromOriginPx - 1040 * threadProgress * scaleY;
                ctx.strokeStyle = rgbString(
                  lerpRgb(BLUE_RGB, { r: 245, g: 248, b: 250 }, 0.55),
                  rayAlpha
                );
                ctx.lineWidth = Math.max(1, 1.25 * scaleX);
                ctx.stroke();
              }

              if (!prefersReducedMotion) {
                const strobeCoreRgb =
                  activeRgb.g > 130 && activeRgb.r < 60
                    ? { r: 204, g: 251, b: 241 }
                    : activeRgb.r > 190 && activeRgb.b > 120
                      ? { r: 252, g: 231, b: 243 }
                      : { r: 245, g: 248, b: 250 };
                const primaryDashOffset =
                  distFromOriginPx - ((elapsedSec / 2.6) * 1140) * scaleY;

                ctx.setLineDash([90 * scaleY, 380 * scaleY]);
                ctx.lineDashOffset = primaryDashOffset;
                ctx.strokeStyle = rgbString(activeRgb, 0.26);
                ctx.lineWidth = 5.6 * scaleX;
                ctx.stroke();

                ctx.strokeStyle = rgbString(
                  lerpRgb(activeRgb, strobeCoreRgb, 0.65),
                  0.92
                );
                ctx.lineWidth = 2.4 * scaleX;
                ctx.stroke();

                ctx.setLineDash([40 * scaleY, 240 * scaleY]);
                ctx.lineDashOffset =
                  distFromOriginPx - ((elapsedSec / 1.8) * 860) * scaleY;
                ctx.strokeStyle = rgbString(strobeCoreRgb, 0.72);
                ctx.lineWidth = 1.8 * scaleX;
                ctx.stroke();
              }
              ctx.restore();
            }

            const drawContinuousHelix = (
              xs: Float32Array,
              depthSign: number,
              isWarp: boolean,
              rgb: RgbColor
            ) => {
              ctx.lineCap = "round";
              ctx.lineJoin = "round";

              // 1. Soft volumetric sheath along entire spiral curve
              ctx.beginPath();
              ctx.moveTo(xs[0], bufY[0]);
              for (let i = 1; i < ptCount; i += 1) ctx.lineTo(xs[i], bufY[i]);
              ctx.strokeStyle = rgbString(rgb, 0.16);
              ctx.lineWidth = 10;
              ctx.stroke();

              // 2. Continuous back-plane base curve (zero gaps across phase crossings)
              ctx.strokeStyle = rgbString(rgb, 0.44);
              ctx.lineWidth = 2.0;
              ctx.stroke();

              // 3. Bright front-facing 3D weave crests drawn smoothly over spine
              const crestRgb = isWarp ? lerpRgb(rgb, SKY_RGB, 0.35) : rgb;
              ctx.beginPath();
              for (let i = 1; i < ptCount; i += 1) {
                if (bufDepth[i - 1] * depthSign > -0.08 && bufDepth[i] * depthSign > -0.08) {
                  ctx.moveTo(xs[i - 1], bufY[i - 1]);
                  ctx.lineTo(xs[i], bufY[i]);
                }
              }
              ctx.strokeStyle = rgbString(crestRgb, 0.96);
              ctx.lineWidth = 2.8;
              ctx.stroke();

              // 4. Streaming pearl-white light pulses riding the front crests
              if (!prefersReducedMotion) {
                ctx.beginPath();
                for (let i = 1; i < ptCount; i += 1) {
                  const pVal = isWarp ? bufPulse[i - 1] : 1 - bufPulse[i - 1] * 0.3;
                  if (pVal > 0.64 && bufDepth[i - 1] * depthSign > 0.12) {
                    ctx.moveTo(xs[i - 1], bufY[i - 1]);
                    ctx.lineTo(xs[i], bufY[i]);
                  }
                }
                ctx.strokeStyle = "rgba(245, 248, 250, 0.72)";
                ctx.lineWidth = 2.5;
                ctx.stroke();
              }
            };

            drawContinuousHelix(bufWarpX, 1, true, blueStrandRgb);
            drawContinuousHelix(bufWeftX, -1, false, pinkStrandRgb);

            // Luminous Gold core strand so all 3 ACM-W colors (Blue, Pink, Gold) remain visible
            ctx.beginPath();
            ctx.moveTo(bufCenterX[0], bufY[0]);
            for (let i = 1; i < ptCount; i += 1) ctx.lineTo(bufCenterX[i], bufY[i]);
            ctx.strokeStyle = rgbString(GOLD_RGB, 0.62);
            ctx.lineWidth = 2.0;
            ctx.stroke();
          }
        }
      }

      if (!prefersReducedMotion && isVisible && isTabVisible) {
        animId = requestAnimationFrame(drawFrame);
      } else {
        animId = 0;
      }
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                isVisible = entry.isIntersecting;
                if (isVisible && isTabVisible && !prefersReducedMotion && !animId) {
                  animId = requestAnimationFrame(drawFrame);
                }
              }
            },
            { threshold: 0 }
          )
        : null;

    if (emblemDotSim) {
      wrapper.dataset.emblemCount = String(emblemDotSim.count);
      wrapper.dataset.emblemState = "resting";
      wrapper.dataset.emblemEnergy = "0.00";
    }
    observer?.observe(stageEl);

    const mapWinPointer = (e: PointerEvent) => {
      if (!emblemDotSim || prefersReducedMotion || lastEmblemAlpha <= 0.05) {
        emblemPointer.active = false;
        emblemPointer.pressing = false;
        return;
      }
      const scale = Math.max(0.5, lastEmblemScale * EMBLEM_RENDER_SCALE_RATIO);
      const half = (EMBLEM_STAGE_PX * scale) * 0.5;
      const localPx = e.clientX - wrapperLeftPx - (lastEmblemScreenX - half);
      const localPy = e.clientY - (lastEmblemDrawY - half);
      const lx = localPx / scale;
      const ly = localPy / scale;
      const inBounds = lx >= -28 && lx <= EMBLEM_STAGE_PX + 28 && ly >= -28 && ly <= EMBLEM_STAGE_PX + 28;
      if (!inBounds) {
        emblemPointer.active = false;
        emblemPointer.pressing = false;
        return;
      }
      const nowMs = performance.now();
      const dtSec = Math.max(8, nowMs - lastPointerTime) / 1000;
      lastPointerTime = nowMs;
      if (!emblemPointer.active) {
        emblemPointer.prevX = lx;
        emblemPointer.prevY = ly;
        emblemPointer.vx = 0;
        emblemPointer.vy = 0;
      } else {
        emblemPointer.prevX = emblemPointer.x;
        emblemPointer.prevY = emblemPointer.y;
        emblemPointer.vx = Math.max(-950, Math.min(950, (lx - emblemPointer.x) / dtSec));
        emblemPointer.vy = Math.max(-950, Math.min(950, (ly - emblemPointer.y) / dtSec));
      }
      emblemPointer.x = lx;
      emblemPointer.y = ly;
      emblemPointer.active = true;
      emblemPointer.pressing = (e.buttons & 1) !== 0;
      emblemDotSim.wake();
    };
    const onWinPointerUp = () => {
      emblemPointer.pressing = false;
      emblemPointer.active = false;
    };
    window.addEventListener("pointermove", mapWinPointer, { passive: true });
    window.addEventListener("pointerdown", mapWinPointer, { passive: true });
    window.addEventListener("pointerup", onWinPointerUp, { passive: true });

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isVisible && !prefersReducedMotion && !animId) {
        animId = requestAnimationFrame(drawFrame);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    // Draw initial frame immediately and start animation loop if active
    drawFrame(performance.now());
    if (!prefersReducedMotion && isVisible && isTabVisible && !animId) {
      animId = requestAnimationFrame(drawFrame);
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
      observer?.disconnect();
      resizeObs?.disconnect();
      window.removeEventListener("pointermove", mapWinPointer);
      window.removeEventListener("pointerdown", mapWinPointer);
      window.removeEventListener("pointerup", onWinPointerUp);
      document.removeEventListener("visibilitychange", handleVisibility);
      emblemAtlas.clear();
    };
  }, [
    stageRef,
    historyProgressRef,
    cameraWorldOffsetRef,
    centerlineSamples,
    milestoneStops,
    viewBoxWidth,
    responsiveScaleY,
    prefersReducedMotion,
    renderStrobeInCanvas,
  ]);

  return (
    <div
      ref={wrapperRef}
      data-testid="living-helix-overlay"
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none z-[19]"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden pointer-events-none">
        <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />
      </div>
    </div>
  );
};
