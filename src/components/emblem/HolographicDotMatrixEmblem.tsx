"use client";

import React, { useEffect, useRef, useState } from "react";
import { createAcmwEmblemCanvas } from "./acmwEmblemSource";
import { attachDotMatrixController, DotMatrixSimulation } from "./dotMatrixPhysics";

interface HolographicDotMatrixEmblemProps {
  /** Logical CSS size of the square emblem stage (default 224px). */
  size?: number;
  prefersReducedMotion?: boolean;
  className?: string;
}

export const HolographicDotMatrixEmblem: React.FC<HolographicDotMatrixEmblemProps> = ({
  size = 224,
  prefersReducedMotion = false,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasSupported, setCanvasSupported] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    return attachDotMatrixController({
      container,
      canvas,
      prefersReducedMotion,
      fallbackSize: size,
      onUnsupported: () => setCanvasSupported(false),
      buildSim: (logicalW, logicalH, isCoarse) => {
        const sampleRes = Math.round(logicalW * 2.5);
        const emblemCanvas = createAcmwEmblemCanvas(sampleRes, 0, 1.68, false);
        const sctx = emblemCanvas.getContext("2d");
        if (!sctx) return null;
        const rgba = sctx.getImageData(0, 0, sampleRes, sampleRes).data;
        return DotMatrixSimulation.fromRgbaBuffer(rgba, sampleRes, sampleRes, {
          width: logicalW,
          height: logicalH,
          spacing: isCoarse ? 1.8 : 1.38,
          alphaThreshold: 22,
          forceRadius: isCoarse ? 72 : 66,
          forceStrength: 2700,
          springStiffness: 155,
          dampingPerSec: 0.014,
          maxDisplacement: 52,
          dotScale: 1.08,
          sharpCore: true,
        });
      },
    });
  }, [size, prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      data-testid="holographic-dot-matrix-emblem"
      data-dotmatrix-state="resting"
      data-dotmatrix-energy="0.00"
      role="img"
      aria-label="SSN ACM-W interactive holographic dot-matrix emblem"
      className={`relative mx-auto select-none ${className}`}
      style={{
        width: size,
        height: size,
        maxWidth: "100%",
        touchAction: "pan-y",
      }}
    >
      {canvasSupported ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block w-full h-full"
        />
      ) : (
        <svg
          viewBox="-75 -75 150 150"
          className="w-full h-full"
          aria-hidden="true"
        >
          <polyline points="-31,-4 0,-35 31,-4" fill="none" stroke="#1595D0" strokeWidth="3.6" strokeLinecap="round" />
          <polyline points="-31,4 -11,24 -4,16 4,24 31,4" fill="none" stroke="#ED247A" strokeWidth="3.6" strokeLinecap="round" />
          <polygon points="-9,27 0,38 9,27" fill="#38BDF8" />
          <text x="0" y="-1" textAnchor="middle" fill="#F5F8FA" fontSize="9.5" fontWeight="700">
            SSN ACM-W
          </text>
        </svg>
      )}
    </div>
  );
};
