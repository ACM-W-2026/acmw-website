"use client";

import React, { useEffect, useRef, useState } from "react";
import { attachDotMatrixController, DotMatrixSimulation } from "./dotMatrixPhysics";

function hexToRgbTuple(hex: string): [number, number, number] {
  let clean = hex.replace("#", "");
  if (clean.length === 3) clean = clean.split("").map((c) => c + c).join("");
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return [56, 189, 248];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

interface HolographicDotMatrixPortraitProps {
  src: string;
  alt: string;
  accentColor?: string;
  glowColor?: string;
  maxHeightPx?: number;
  eager?: boolean;
  prefersReducedMotion?: boolean;
  compact?: boolean;
  className?: string;
}

export const HolographicDotMatrixPortrait: React.FC<HolographicDotMatrixPortraitProps> = ({
  src,
  alt,
  accentColor = "#1595D0",
  glowColor = "rgba(21, 149, 208, 0.28)",
  maxHeightPx,
  eager = false,
  prefersReducedMotion = false,
  compact = false,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const auraCanvasRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, [src]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!container || !canvas || !img || !imgLoaded || prefersReducedMotion) return;
    if (img.naturalWidth < 2 || img.naturalHeight < 2) return;

    const accentRgb = hexToRgbTuple(accentColor);
    let mounted = true;

    const cleanup = attachDotMatrixController({
      container,
      canvas,
      prefersReducedMotion,
      fallbackSize: compact ? 92 : 340,
      eager,
      onUnsupported: () => {
        if (mounted) setCanvasReady(false);
      },
      buildSim: (logicalW, logicalH, isCoarse) => {
        const off = document.createElement("canvas");
        const scale = isCoarse ? 1.75 : 2.25;
        const sw = Math.max(48, Math.round(logicalW * scale));
        const sh = Math.max(48, Math.round(logicalH * scale));
        off.width = sw;
        off.height = sh;
        const octx = off.getContext("2d");
        if (!octx) return null;

        const imgAspect = img.naturalWidth / img.naturalHeight;
        const boxAspect = sw / sh;
        let dw = sw;
        let dh = sh;
        let dx = 0;
        let dy = 0;
        if (imgAspect > boxAspect) {
          dh = sw / imgAspect;
          dy = (sh - dh) * 0.5;
        } else {
          dw = sh * imgAspect;
          dx = (sw - dw) * 0.5;
        }
        octx.drawImage(img, dx, dy, dw, dh);

        // Bake contour-following ethereal silhouette halo ONCE onto backing canvas (0ms/frame during motion)
        const auraCanvas = auraCanvasRef.current;
        if (auraCanvas) {
          const aw = Math.max(48, Math.round(logicalW));
          const ah = Math.max(48, Math.round(logicalH));
          if (auraCanvas.width !== aw || auraCanvas.height !== ah) {
            auraCanvas.width = aw;
            auraCanvas.height = ah;
          }
          const actx = auraCanvas.getContext("2d");
          if (actx) {
            const adx = dx / scale;
            const ady = dy / scale;
            const adw = dw / scale;
            const adh = dh / scale;
            const maskCanvas = document.createElement("canvas");
            maskCanvas.width = aw;
            maskCanvas.height = ah;
            const mctx = maskCanvas.getContext("2d");
            if (mctx) {
              mctx.drawImage(img, adx, ady, adw, adh);
              mctx.globalCompositeOperation = "source-in";
              mctx.fillStyle = accentColor;
              mctx.fillRect(0, 0, aw, ah);
            }
            actx.clearRect(0, 0, aw, ah);
            actx.save();
            actx.filter = compact ? "blur(7px)" : "blur(14px)";
            actx.globalAlpha = compact ? 0.55 : 0.62;
            actx.drawImage(maskCanvas, 0, 0, aw, ah);
            actx.filter = compact ? "blur(3px)" : "blur(6px)";
            actx.globalAlpha = 0.34;
            actx.drawImage(maskCanvas, 0, 0, aw, ah);
            actx.restore();
          }
        }

        const rgba = octx.getImageData(0, 0, sw, sh).data;
        const spacing = compact ? (isCoarse ? 1.75 : 1.35) : isCoarse ? 1.9 : 1.55;

        const sim = DotMatrixSimulation.fromPortraitBuffer(rgba, sw, sh, {
          width: logicalW,
          height: logicalH,
          spacing,
          alphaThreshold: 24,
          forceRadius: compact ? 28 : isCoarse ? 66 : 62,
          forceStrength: compact ? 1650 : 2550,
          springStiffness: 155,
          dampingPerSec: 0.014,
          maxDisplacement: compact ? 16 : 48,
          accentRgb,
          maxParticles: compact ? 2600 : isCoarse ? 5600 : 14500,
        });
        if (mounted && sim.count > 0) setCanvasReady(true);
        return sim;
      },
    });

    return () => {
      mounted = false;
      cleanup();
    };
  }, [imgLoaded, accentColor, prefersReducedMotion, compact, eager]);

  return (
    <div
      ref={containerRef}
      data-testid="dot-matrix-portrait"
      className={`relative flex items-center justify-center select-none ${className}`}
      style={{
        touchAction: "pan-y",
      }}
    >
      {/* Ambient radial atmosphere behind cutout particles */}
      <div
        aria-hidden="true"
        className="absolute inset-[-8%] rounded-full pointer-events-none opacity-90"
        style={{
          background: `radial-gradient(ellipse at 50% 50%, ${accentColor}30 0%, ${glowColor} 38%, transparent 72%)`,
        }}
      />
      {/* Static baked contour-hugging ethereal silhouette halo (zero per-frame blur cost) */}
      {!prefersReducedMotion && (
        <canvas
          ref={auraCanvasRef}
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300 ${
            canvasReady ? "opacity-90" : "opacity-0"
          }`}
        />
      )}
      {/* Sizing & accessibility baseline image (remains hidden behind canvas when active) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setImgLoaded(true)}
        className={`relative w-auto max-w-full object-contain pointer-events-none select-none transition-opacity duration-300 ${
          compact ? "max-h-full max-w-full h-auto" : "max-h-[480px] xl:max-h-[520px]"
        } ${canvasReady && !prefersReducedMotion ? "opacity-0" : "opacity-100"}`}
        style={{
          ...(maxHeightPx !== undefined && !compact ? { maxHeight: `${maxHeightPx}px` } : {}),
          filter: `drop-shadow(0 0 12px ${accentColor}88)`,
        }}
      />
      {!prefersReducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-200 ${
            canvasReady ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
};
