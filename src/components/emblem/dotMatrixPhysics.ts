/**
 * Interactive Holographic Dot-Matrix Physics & Canvas 2D Sprite Renderer
 * Zero external dependencies, zero per-frame allocations, idle rAF sleep.
 */

export interface DotMatrixPointer {
  active: boolean;
  pressing: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  prevX?: number;
  prevY?: number;
}

export interface DotMatrixOptions {
  width: number;
  height: number;
  spacing: number;
  alphaThreshold?: number;
  forceRadius?: number;
  forceStrength?: number;
  springStiffness?: number;
  dampingPerSec?: number;
  maxDisplacement?: number;
  dotScale?: number;
  sharpCore?: boolean;
}

const MAX_DT = 0.033;
const SUBSTEP_LIMIT = 0.017;

export class DotMatrixSimulation {
  readonly width: number;
  readonly height: number;
  readonly spacing: number;
  readonly count: number;

  readonly homeX: Float32Array;
  readonly homeY: Float32Array;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly vx: Float32Array;
  readonly vy: Float32Array;
  readonly r: Uint8Array;
  readonly g: Uint8Array;
  readonly b: Uint8Array;
  readonly baseAlpha: Float32Array;
  private readonly asleep: Uint8Array;

  dirtyMinX = 0;
  dirtyMinY = 0;
  dirtyMaxX = 0;
  dirtyMaxY = 0;
  hasActiveBounds = false;
  prevDirtyMinX = 0;
  prevDirtyMinY = 0;
  prevDirtyMaxX = 0;
  prevDirtyMaxY = 0;
  hadPrevBounds = false;

  forceRadius: number;
  forceStrength: number;
  springStiffness: number;
  dampingPerSec: number;
  maxDisplacement: number;
  readonly dotScale: number;
  readonly sharpCore: boolean;

  private settled = true;

  private constructor(
    width: number,
    height: number,
    spacing: number,
    homeX: Float32Array,
    homeY: Float32Array,
    r: Uint8Array,
    g: Uint8Array,
    b: Uint8Array,
    baseAlpha: Float32Array,
    opts: DotMatrixOptions
  ) {
    this.width = width;
    this.height = height;
    this.spacing = spacing;
    this.count = homeX.length;
    this.homeX = homeX;
    this.homeY = homeY;
    this.x = homeX.slice();
    this.y = homeY.slice();
    this.vx = new Float32Array(this.count);
    this.vy = new Float32Array(this.count);
    this.r = r;
    this.g = g;
    this.b = b;
    this.baseAlpha = baseAlpha;
    this.asleep = new Uint8Array(this.count);
    this.asleep.fill(1);

    this.forceRadius = opts.forceRadius ?? 64;
    this.forceStrength = opts.forceStrength ?? 2200;
    this.springStiffness = opts.springStiffness ?? 115;
    this.dampingPerSec = opts.dampingPerSec ?? 0.032;
    this.maxDisplacement = opts.maxDisplacement ?? 52;
    this.dotScale = opts.dotScale ?? 1.46;
    this.sharpCore = opts.sharpCore ?? false;
  }

  /**
   * Samples an HTMLImageElement (such as a transparent pioneer cutout portrait)
   * into a crisp tonal + accent holographic dot matrix.
   */
  static fromPortraitBuffer(
    rgba: Uint8ClampedArray,
    srcWidth: number,
    srcHeight: number,
    opts: DotMatrixOptions & { accentRgb?: [number, number, number]; maxParticles?: number }
  ): DotMatrixSimulation {
    const w = Math.max(32, opts.width);
    const h = Math.max(32, opts.height);
    let spacing = Math.max(1.25, opts.spacing);
    const threshold = opts.alphaThreshold ?? 28;
    const [ar, ag, ab] = opts.accentRgb ?? [56, 189, 248];
    const maxParticles = opts.maxParticles ?? 9500;

    // Account for ~78% typical portrait cutout fill ratio so count respects maxParticles
    const roughCols = Math.max(1, Math.floor(w / spacing));
    const roughRows = Math.max(1, Math.floor(h / spacing));
    if (roughCols * roughRows * 0.78 > maxParticles) {
      spacing = Math.max(spacing, Math.sqrt((w * h * 0.78) / maxParticles));
    }

    const cols = Math.max(1, Math.floor(w / spacing));
    const rows = Math.max(1, Math.floor(h / spacing));
    const offsetX = (w - cols * spacing) * 0.5;
    const offsetY = (h - rows * spacing) * 0.5;

    const tmpX: number[] = [];
    const tmpY: number[] = [];
    const tmpR: number[] = [];
    const tmpG: number[] = [];
    const tmpB: number[] = [];
    const tmpA: number[] = [];

    const lumAt = (x: number, y: number) => {
      const cx = Math.min(srcWidth - 1, Math.max(0, x));
      const cy = Math.min(srcHeight - 1, Math.max(0, y));
      const p = (cy * srcWidth + cx) * 4;
      return (0.299 * (rgba[p] ?? 0) + 0.587 * (rgba[p + 1] ?? 0) + 0.114 * (rgba[p + 2] ?? 0)) / 255;
    };

    const sampleRgbaAvg = (x: number, y: number) => {
      const x0 = Math.min(srcWidth - 1, Math.max(0, x));
      const y0 = Math.min(srcHeight - 1, Math.max(0, y));
      const x1 = Math.min(srcWidth - 1, x0 + 1);
      const y1 = Math.min(srcHeight - 1, y0 + 1);
      const p00 = (y0 * srcWidth + x0) * 4;
      const p10 = (y0 * srcWidth + x1) * 4;
      const p01 = (y1 * srcWidth + x0) * 4;
      const p11 = (y1 * srcWidth + x1) * 4;
      return {
        r: ((rgba[p00] ?? 0) + (rgba[p10] ?? 0) + (rgba[p01] ?? 0) + (rgba[p11] ?? 0)) * 0.25,
        g: ((rgba[p00 + 1] ?? 0) + (rgba[p10 + 1] ?? 0) + (rgba[p01 + 1] ?? 0) + (rgba[p11 + 1] ?? 0)) * 0.25,
        b: ((rgba[p00 + 2] ?? 0) + (rgba[p10 + 2] ?? 0) + (rgba[p01 + 2] ?? 0) + (rgba[p11 + 2] ?? 0)) * 0.25,
        a: ((rgba[p00 + 3] ?? 0) + (rgba[p10 + 3] ?? 0) + (rgba[p01 + 3] ?? 0) + (rgba[p11 + 3] ?? 0)) * 0.25,
      };
    };

    for (let row = 0; row < rows; row++) {
      const py = offsetY + (row + 0.5) * spacing;
      const sy = Math.min(srcHeight - 1, Math.max(0, Math.round((py / h) * (srcHeight - 1))));
      // Hexagonal half-row stagger breaks up Cartesian aliasing on organic curves
      const stagger = (row & 1) * spacing * 0.5;
      for (let col = 0; col < cols; col++) {
        const px = offsetX + (col + 0.25) * spacing + stagger;
        if (px > w - 0.5) continue;
        const sx = Math.min(srcWidth - 1, Math.max(0, Math.round((px / w) * (srcWidth - 1))));
        const sampled = sampleRgbaAvg(sx, sy);
        const a = sampled.a;
        if (a < threshold) continue;

        const sr = sampled.r;
        const sg = sampled.g;
        const sb = sampled.b;
        const lum = (0.299 * sr + 0.587 * sg + 0.114 * sb) / 255;

        // 4-neighbor gradient unsharp detail + silhouette edge detection
        const lumL = lumAt(sx - 2, sy);
        const lumR = lumAt(sx + 2, sy);
        const lumU = lumAt(sx, sy - 2);
        const lumD = lumAt(sx, sy + 2);
        const localAvg = (lumL + lumR + lumU + lumD) * 0.25;
        const sharpLum = Math.max(0, Math.min(1, lum + (lum - localAvg) * 0.85));
        const detailGrad = Math.min(1, (Math.abs(lumR - lumL) + Math.abs(lumD - lumU)) * 2.2);

        const lIdx = (sy * srcWidth + Math.max(0, sx - 2)) * 4 + 3;
        const rIdx = (sy * srcWidth + Math.min(srcWidth - 1, sx + 2)) * 4 + 3;
        const isEdge = (rgba[lIdx] ?? 0) < threshold || (rgba[rIdx] ?? 0) < threshold;
        const edgeMix = isEdge ? 0.36 : detailGrad * 0.08;

        const maxC = Math.max(sr, sg, sb);
        const minC = Math.min(sr, sg, sb);
        const sat = maxC > 1 ? (maxC - minC) / maxC : 0;
        const targetLum = 0.16 + Math.pow(sharpLum, 0.92) * 0.84;

        let vr: number;
        let vg: number;
        let vb: number;
        if (sat >= 0.06) {
          // Preserve vivid true source chroma with sharpened tonal range
          const scaleLum = (targetLum * 255) / Math.max(20, lum * 255);
          const cr = sr * scaleLum;
          const cg = sg * scaleLum;
          const cb = sb * scaleLum;
          const baseL = targetLum * 255;
          vr = baseL + (cr - baseL) * 1.24;
          vg = baseL + (cg - baseL) * 1.24;
          vb = baseL + (cb - baseL) * 1.24;
        } else {
          // Archival grayscale portraits: dimensional holographic indigo-to-pearl gradient
          const midWeight = Math.sin(sharpLum * Math.PI) * 0.42;
          const hiWeight = Math.max(0, (sharpLum - 0.52) / 0.48);
          const tone = 30 + sharpLum * 222;
          vr = tone * (1 - midWeight) + ar * midWeight + hiWeight * 10;
          vg = (tone + 4) * (1 - midWeight) + ag * midWeight + hiWeight * 6;
          vb = (tone + 14) * (1 - midWeight) + ab * midWeight;
        }

        tmpX.push(px);
        tmpY.push(py);
        tmpR.push(Math.max(0, Math.min(255, Math.round(vr * (1 - edgeMix) + ar * edgeMix))));
        tmpG.push(Math.max(0, Math.min(255, Math.round(vg * (1 - edgeMix) + ag * edgeMix))));
        tmpB.push(Math.max(0, Math.min(255, Math.round(vb * (1 - edgeMix) + ab * edgeMix))));
        tmpA.push(Math.min(1, (a / 255) * (isEdge ? 0.96 : 0.48 + sharpLum * 0.44 + detailGrad * 0.08)));
      }
    }

    return new DotMatrixSimulation(
      w,
      h,
      spacing,
      Float32Array.from(tmpX),
      Float32Array.from(tmpY),
      Uint8Array.from(tmpR),
      Uint8Array.from(tmpG),
      Uint8Array.from(tmpB),
      Float32Array.from(tmpA),
      opts
    );
  }

  /**
   * Samples RGBA pixel data on a deterministic grid aligned to pixel centers,
   * preserving source aspect ratio and filtering by alphaThreshold.
   */
  static fromRgbaBuffer(
    rgba: Uint8ClampedArray,
    srcWidth: number,
    srcHeight: number,
    opts: DotMatrixOptions
  ): DotMatrixSimulation {
    const w = Math.max(32, opts.width);
    const h = Math.max(32, opts.height);
    const spacing = Math.max(1.25, opts.spacing);
    const threshold = opts.alphaThreshold ?? 22;

    const cols = Math.max(1, Math.floor(w / spacing));
    const rows = Math.max(1, Math.floor(h / spacing));
    const offsetX = (w - cols * spacing) * 0.5;
    const offsetY = (h - rows * spacing) * 0.5;

    const tmpX: number[] = [];
    const tmpY: number[] = [];
    const tmpR: number[] = [];
    const tmpG: number[] = [];
    const tmpB: number[] = [];
    const tmpA: number[] = [];

    for (let row = 0; row < rows; row++) {
      const py = offsetY + (row + 0.5) * spacing;
      const sy = Math.min(srcHeight - 1, Math.max(0, Math.round((py / h) * (srcHeight - 1))));
      for (let col = 0; col < cols; col++) {
        const px = offsetX + (col + 0.5) * spacing;
        const sx = Math.min(srcWidth - 1, Math.max(0, Math.round((px / w) * (srcWidth - 1))));
        const idx = (sy * srcWidth + sx) * 4;
        const a = rgba[idx + 3] ?? 0;
        if (a < threshold) continue;

        tmpX.push(px);
        tmpY.push(py);
        tmpR.push(rgba[idx] ?? 21);
        tmpG.push(rgba[idx + 1] ?? 149);
        tmpB.push(rgba[idx + 2] ?? 208);
        tmpA.push(Math.min(1, 0.42 + (a / 255) * 0.58));
      }
    }

    return new DotMatrixSimulation(
      w,
      h,
      spacing,
      Float32Array.from(tmpX),
      Float32Array.from(tmpY),
      Uint8Array.from(tmpR),
      Uint8Array.from(tmpG),
      Uint8Array.from(tmpB),
      Float32Array.from(tmpA),
      opts
    );
  }

  isSettled(): boolean {
    return this.settled;
  }

  wake(): void {
    this.settled = false;
  }

  reset(): void {
    this.x.set(this.homeX);
    this.y.set(this.homeY);
    this.vx.fill(0);
    this.vy.fill(0);
    this.asleep.fill(1);
    this.hasActiveBounds = false;
    this.hadPrevBounds = false;
    this.settled = true;
  }

  private stepSub(dt: number, pointer: DotMatrixPointer): void {
    const kSpring = this.springStiffness;
    const damp = Math.pow(this.dampingPerSec, dt);
    const radius = pointer.pressing ? this.forceRadius * 1.16 : this.forceRadius;
    const radiusSq = radius * radius;
    const force = pointer.pressing ? this.forceStrength * 1.24 : this.forceStrength;
    const maxDisp = this.maxDisplacement;
    const maxDispSq = maxDisp * maxDisp;

    const pvx = Math.max(-900, Math.min(900, pointer.vx));
    const pvy = Math.max(-900, Math.min(900, pointer.vy));
    const pSpeed = Math.hypot(pvx, pvy);
    const sweepScale = Math.min(1.45, pSpeed / 360) * 0.52;
    const prevPx = pointer.prevX ?? pointer.x;
    const prevPy = pointer.prevY ?? pointer.y;
    const segX = pointer.x - prevPx;
    const segY = pointer.y - prevPy;
    const segLenSq = segX * segX + segY * segY;
    const invSpeed = pSpeed > 1 ? 1 / pSpeed : 0;
    const dirVx = pvx * invSpeed;
    const dirVy = pvy * invSpeed;

    const minCursorX = Math.min(prevPx, pointer.x) - radius;
    const maxCursorX = Math.max(prevPx, pointer.x) + radius;
    const minCursorY = Math.min(prevPy, pointer.y) - radius;
    const maxCursorY = Math.max(prevPy, pointer.y) + radius;

    for (let i = 0; i < this.count; i++) {
      const hx = this.homeX[i];
      const hy = this.homeY[i];
      let px = this.x[i];
      let py = this.y[i];

      const inCursorBand =
        pointer.active &&
        px >= minCursorX &&
        px <= maxCursorX &&
        py >= minCursorY &&
        py <= maxCursorY;

      if (!inCursorBand && this.asleep[i] === 1) {
        continue;
      }

      let vx = this.vx[i];
      let vy = this.vy[i];

      if (
        !inCursorBand &&
        Math.abs(px - hx) < 0.025 &&
        Math.abs(py - hy) < 0.025 &&
        Math.abs(vx) < 0.25 &&
        Math.abs(vy) < 0.25
      ) {
        this.x[i] = hx;
        this.y[i] = hy;
        this.vx[i] = 0;
        this.vy[i] = 0;
        this.asleep[i] = 1;
        continue;
      }

      // Underdamped spring return toward home
      vx += (hx - px) * kSpring * dt;
      vy += (hy - py) * kSpring * dt;

      if (inCursorBand) {
        // Continuous capsule closest point along swept cursor path [prev -> curr]
        let cx = pointer.x;
        let cy = pointer.y;
        if (segLenSq > 0.25) {
          const tSeg = Math.max(0, Math.min(1, ((px - prevPx) * segX + (py - prevPy) * segY) / segLenSq));
          cx = prevPx + segX * tSeg;
          cy = prevPy + segY * tSeg;
        }
        const dx = px - cx;
        const dy = py - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < radiusSq) {
          this.asleep[i] = 0;
          const dist = Math.sqrt(d2);
          const falloff = 1 - dist / radius;
          const shaped = falloff * falloff * (1.2 - 0.2 * falloff);
          if (dist > 0.001) {
            const nx = dx / dist;
            const ny = dy / dist;
            vx += nx * force * shaped * dt;
            vy += ny * force * shaped * dt;
            if (pSpeed > 25) {
              const side = dirVx * ny - dirVy * nx >= 0 ? 1 : -1;
              const slip = force * 0.28 * Math.min(1, pSpeed / 420) * shaped * dt * side;
              vx += -dirVy * slip;
              vy += dirVx * slip;
            }
          } else {
            vy -= force * shaped * dt;
          }
          vx += pvx * sweepScale * shaped * dt * 8.0;
          vy += pvy * sweepScale * shaped * dt * 8.0;
        }
      }

      vx *= damp;
      vy *= damp;
      px += vx * dt;
      py += vy * dt;

      // Bound displacement cleanly to preserve emblem/portrait legibility
      const ox = px - hx;
      const oy = py - hy;
      const o2 = ox * ox + oy * oy;
      if (o2 > maxDispSq) {
        const scale = maxDisp / Math.sqrt(o2);
        px = hx + ox * scale;
        py = hy + oy * scale;
        vx *= 0.65;
        vy *= 0.65;
      }

      this.x[i] = px;
      this.y[i] = py;
      this.vx[i] = vx;
      this.vy[i] = vy;
    }
  }

  /**
   * Advances simulation with bounded dt and substepping.
   * Returns aggregate displacement/velocity energy; halts & resets when settled.
   */
  step(dtRaw: number, pointer: DotMatrixPointer): number {
    if (this.settled && !pointer.active) return 0;

    this.prevDirtyMinX = this.dirtyMinX;
    this.prevDirtyMinY = this.dirtyMinY;
    this.prevDirtyMaxX = this.dirtyMaxX;
    this.prevDirtyMaxY = this.dirtyMaxY;
    this.hadPrevBounds = this.hasActiveBounds;

    const dt = Math.min(MAX_DT, Math.max(0.001, dtRaw));
    if (dt > SUBSTEP_LIMIT) {
      const half = dt * 0.5;
      this.stepSub(half, pointer);
      this.stepSub(half, pointer);
    } else {
      this.stepSub(dt, pointer);
    }

    let maxDispSq = 0;
    let maxVelSq = 0;
    let totalEnergy = 0;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let activeCount = 0;

    for (let i = 0; i < this.count; i++) {
      if (this.asleep[i] === 1) continue;
      activeCount++;
      const px = this.x[i];
      const py = this.y[i];
      const hx = this.homeX[i];
      const hy = this.homeY[i];
      const ox = px - hx;
      const oy = py - hy;
      const dispSq = ox * ox + oy * oy;
      const velSq = this.vx[i] * this.vx[i] + this.vy[i] * this.vy[i];
      if (dispSq > maxDispSq) maxDispSq = dispSq;
      if (velSq > maxVelSq) maxVelSq = velSq;
      totalEnergy += Math.sqrt(dispSq) + Math.sqrt(velSq) * 0.03;

      const xLo = px < hx ? px : hx;
      const xHi = px > hx ? px : hx;
      const yLo = py < hy ? py : hy;
      const yHi = py > hy ? py : hy;
      if (xLo < minX) minX = xLo;
      if (xHi > maxX) maxX = xHi;
      if (yLo < minY) minY = yLo;
      if (yHi > maxY) maxY = yHi;
    }

    if (activeCount > 0) {
      this.dirtyMinX = minX;
      this.dirtyMinY = minY;
      this.dirtyMaxX = maxX;
      this.dirtyMaxY = maxY;
      this.hasActiveBounds = true;
    } else {
      this.hasActiveBounds = false;
    }

    if (!pointer.active && maxDispSq < 0.35 * 0.35 && maxVelSq < 2.2 * 2.2) {
      this.reset();
      return 0;
    }

    this.settled = false;
    return this.count > 0 ? totalEnergy / this.count : 0;
  }
}

interface CachedSimRender {
  restDpr: number;
  bufW: number;
  bufH: number;
  restImageData: ImageData;
  workCanvas: HTMLCanvasElement;
  workCtx: CanvasRenderingContext2D | null;
  workImageData: ImageData | null;
  workHasRest: boolean;
}

/**
 * Splits a soft circular micro-dot directly into an RGBA ImageData buffer with
 * branch-free transparent fast-path and Porter-Duff src-over overlap blending.
 */
function splatMicroDot(
  buf: Uint8ClampedArray,
  bufW: number,
  bufH: number,
  cx: number,
  cy: number,
  rPx: number,
  cr: number,
  cg: number,
  cb: number,
  alphaScale: number,
  sharpCore = false
): void {
  const x0 = Math.max(0, Math.floor(cx - rPx));
  const x1 = Math.min(bufW - 1, Math.ceil(cx + rPx));
  const y0 = Math.max(0, Math.floor(cy - rPx));
  const y1 = Math.min(bufH - 1, Math.ceil(cy + rPx));
  const invR2 = 1 / Math.max(0.25, rPx * rPx);
  const coreThresh = sharpCore ? 0.48 : 0.32;
  const edgeSlope = sharpCore ? 1.92 : 1.47;

  for (let iy = y0; iy <= y1; iy++) {
    const dy = iy + 0.5 - cy;
    const dy2 = dy * dy;
    let p = (iy * bufW + x0) * 4;
    for (let ix = x0; ix <= x1; ix++, p += 4) {
      const dx = ix + 0.5 - cx;
      const dNorm2 = (dx * dx + dy2) * invR2;
      if (dNorm2 >= 1) continue;

      const falloff = dNorm2 <= coreThresh ? 1 : (1 - dNorm2) * edgeSlope;
      const sa = alphaScale * (falloff > 1 ? 1 : falloff);
      const sa255 = (sa * 255 + 0.5) | 0;
      if (sa255 <= 0) continue;

      const da255 = buf[p + 3];
      if (da255 === 0) {
        buf[p] = cr;
        buf[p + 1] = cg;
        buf[p + 2] = cb;
        buf[p + 3] = sa255 > 255 ? 255 : sa255;
      } else {
        const invSa = 255 - sa255;
        const wD = (da255 * invSa + 127) >> 8;
        const outA = sa255 + wD;
        if (outA > 0) {
          const invOut = 1 / outA;
          buf[p] = Math.min(255, ((cr * sa255 + buf[p] * wD) * invOut) | 0);
          buf[p + 1] = Math.min(255, ((cg * sa255 + buf[p + 1] * wD) * invOut) | 0);
          buf[p + 2] = Math.min(255, ((cb * sa255 + buf[p + 2] * wD) * invOut) | 0);
          buf[p + 3] = outA > 255 ? 255 : outA;
        }
      }
    }
  }
}

/**
 * Caches pre-baked rest ImageData bitmaps & reusable scratch pixel buffers per
 * simulation, replacing thousands of per-frame Canvas drawImage() calls with
 * direct sub-millisecond circular micro-dot pixel splatting.
 */
export class DotSpriteAtlas {
  private simCache = new WeakMap<DotMatrixSimulation, CachedSimRender>();

  getSimCache(sim: DotMatrixSimulation, dpr: number, baseDrawSize: number): CachedSimRender {
    const existing = this.simCache.get(sim);
    if (existing && Math.abs(existing.restDpr - dpr) < 0.01) {
      return existing;
    }

    const bufW = Math.max(1, Math.round(sim.width * dpr));
    const bufH = Math.max(1, Math.round(sim.height * dpr));
    const workCanvas = document.createElement("canvas");
    workCanvas.width = bufW;
    workCanvas.height = bufH;
    const workCtx = workCanvas.getContext("2d");
    const workImageData = workCtx ? workCtx.createImageData(bufW, bufH) : null;
    const restImageData = workCtx
      ? workCtx.createImageData(bufW, bufH)
      : new ImageData(bufW, bufH);

    const restBuf = restImageData.data;
    const rPx = Math.max(0.95, baseDrawSize * 0.5 * dpr);
    for (let i = 0; i < sim.count; i++) {
      splatMicroDot(
        restBuf,
        bufW,
        bufH,
        sim.homeX[i] * dpr,
        sim.homeY[i] * dpr,
        rPx,
        sim.r[i],
        sim.g[i],
        sim.b[i],
        sim.baseAlpha[i],
        sim.sharpCore
      );
    }
    if (workCtx) {
      workCtx.putImageData(restImageData, 0, 0);
    }

    const cached: CachedSimRender = {
      restDpr: dpr,
      bufW,
      bufH,
      restImageData,
      workCanvas,
      workCtx,
      workImageData,
      workHasRest: true,
    };
    this.simCache.set(sim, cached);
    return cached;
  }

  clear(): void {
    this.simCache = new WeakMap();
  }
}

/**
 * Zeroes an ImageData pixel buffer strictly inside `[px0..px1, py0..py1]`.
 */
function clearPixelSubRect(
  buf: Uint8ClampedArray,
  bufW: number,
  px0: number,
  py0: number,
  pw: number,
  ph: number
): void {
  const rowBytes = pw * 4;
  for (let y = py0; y < py0 + ph; y++) {
    const start = (y * bufW + px0) * 4;
    buf.fill(0, start, start + rowBytes);
  }
}

/**
 * Renders the current dot-matrix simulation frame onto `ctx`.
 */
export function renderDotMatrix(
  ctx: CanvasRenderingContext2D,
  sim: DotMatrixSimulation,
  atlas: DotSpriteAtlas,
  dpr: number,
  offsetX = 0,
  offsetY = 0,
  scale = 1,
  masterAlpha = 1,
  usePartialDirty = false
): void {
  const isFullCanvas = offsetX === 0 && offsetY === 0 && scale === 1;
  const baseDrawSize = Math.max(1.6, sim.spacing * sim.dotScale);
  const cached = atlas.getSimCache(sim, dpr, baseDrawSize);
  const rPxBase = Math.max(0.95, baseDrawSize * 0.5 * dpr);

  // Full dedicated portrait canvas + direct putImageData fast path (zero Canvas drawImage churn)
  if (isFullCanvas && masterAlpha >= 0.99 && cached.workImageData) {
    if (sim.isSettled()) {
      ctx.putImageData(cached.restImageData, 0, 0);
      return;
    }

    const workBuf = cached.workImageData.data;
    if (usePartialDirty && (sim.hasActiveBounds || sim.hadPrevBounds)) {
      const minX = Math.min(
        sim.hasActiveBounds ? sim.dirtyMinX : Infinity,
        sim.hadPrevBounds ? sim.prevDirtyMinX : Infinity
      );
      const minY = Math.min(
        sim.hasActiveBounds ? sim.dirtyMinY : Infinity,
        sim.hadPrevBounds ? sim.prevDirtyMinY : Infinity
      );
      const maxX = Math.max(
        sim.hasActiveBounds ? sim.dirtyMaxX : -Infinity,
        sim.hadPrevBounds ? sim.prevDirtyMaxX : -Infinity
      );
      const maxY = Math.max(
        sim.hasActiveBounds ? sim.dirtyMaxY : -Infinity,
        sim.hadPrevBounds ? sim.prevDirtyMaxY : -Infinity
      );
      const padCss = Math.ceil(baseDrawSize * 1.4 + 3);
      const px0 = Math.max(0, Math.floor((minX - padCss) * dpr));
      const py0 = Math.max(0, Math.floor((minY - padCss) * dpr));
      const px1 = Math.min(cached.bufW, Math.ceil((maxX + padCss) * dpr));
      const py1 = Math.min(cached.bufH, Math.ceil((maxY + padCss) * dpr));
      const pw = px1 - px0;
      const ph = py1 - py0;

      if (pw > 0 && ph > 0 && pw * ph < cached.bufW * cached.bufH * 0.72) {
        clearPixelSubRect(workBuf, cached.bufW, px0, py0, pw, ph);
        const cssX0 = px0 / dpr - baseDrawSize * 1.3;
        const cssX1 = px1 / dpr + baseDrawSize * 1.3;
        const cssY0 = py0 / dpr - baseDrawSize * 1.3;
        const cssY1 = py1 / dpr + baseDrawSize * 1.3;
        for (let i = 0; i < sim.count; i++) {
          const px = sim.x[i];
          const py = sim.y[i];
          if (px < cssX0 || px > cssX1 || py < cssY0 || py > cssY1) continue;
          const dx = px - sim.homeX[i];
          const dy = py - sim.homeY[i];
          const d2 = dx * dx + dy * dy;
          const rScale = d2 > 0.36 ? 1 + Math.min(0.2, Math.sqrt(d2) * 0.008) : 1;
          splatMicroDot(
            workBuf,
            cached.bufW,
            cached.bufH,
            px * dpr,
            py * dpr,
            rPxBase * rScale,
            sim.r[i],
            sim.g[i],
            sim.b[i],
            sim.baseAlpha[i]
          );
        }
        ctx.putImageData(cached.workImageData, 0, 0, px0, py0, pw, ph);
        return;
      }
    }

    // Full active frame pixel splat + single putImageData blit
    workBuf.fill(0);
    for (let i = 0; i < sim.count; i++) {
      const px = sim.x[i];
      const py = sim.y[i];
      const dx = px - sim.homeX[i];
      const dy = py - sim.homeY[i];
      const d2 = dx * dx + dy * dy;
      const rScale = d2 > 0.36 ? 1 + Math.min(0.2, Math.sqrt(d2) * 0.008) : 1;
      splatMicroDot(
        workBuf,
        cached.bufW,
        cached.bufH,
        px * dpr,
        py * dpr,
        rPxBase * rScale,
        sim.r[i],
        sim.g[i],
        sim.b[i],
        sim.baseAlpha[i]
      );
    }
    ctx.putImageData(cached.workImageData, 0, 0);
    return;
  }

  // Scaled / offset composite path (e.g. LivingHelixOverlay emblem): splat to workCanvas + 1 drawImage
  if (cached.workCtx && cached.workImageData) {
    if (sim.isSettled()) {
      if (!cached.workHasRest) {
        cached.workCtx.putImageData(cached.restImageData, 0, 0);
        cached.workHasRest = true;
      }
    } else {
      cached.workHasRest = false;
      const workBuf = cached.workImageData.data;
      workBuf.fill(0);
      for (let i = 0; i < sim.count; i++) {
        const px = sim.x[i];
        const py = sim.y[i];
        const dx = px - sim.homeX[i];
        const dy = py - sim.homeY[i];
        const d2 = dx * dx + dy * dy;
        const rScale = d2 > 0.36 ? 1 + Math.min(0.2, Math.sqrt(d2) * 0.008) : 1;
        splatMicroDot(
          workBuf,
          cached.bufW,
          cached.bufH,
          px * dpr,
          py * dpr,
          rPxBase * rScale,
          sim.r[i],
          sim.g[i],
          sim.b[i],
          sim.baseAlpha[i],
          sim.sharpCore
        );
      }
      cached.workCtx.putImageData(cached.workImageData, 0, 0);
    }

    ctx.save();
    ctx.globalAlpha = masterAlpha;
    if (isFullCanvas) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, sim.width, sim.height);
      ctx.drawImage(cached.workCanvas, 0, 0, sim.width, sim.height);
    } else {
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);
      ctx.drawImage(cached.workCanvas, 0, 0, sim.width, sim.height);
    }
    ctx.restore();
  }
}

/**
 * Shared canvas controller for interactive dot-matrix components: handles DPR clamping,
 * continuous segment-swept pointer input, ResizeObserver, IntersectionObserver,
 * tab-visibility gating, reduced motion, and automatic idle rAF sleep.
 */
export function attachDotMatrixController(options: {
  container: HTMLElement;
  canvas: HTMLCanvasElement;
  prefersReducedMotion: boolean;
  buildSim: (logicalW: number, logicalH: number, isCoarse: boolean) => DotMatrixSimulation | null;
  onUnsupported?: () => void;
  fallbackSize?: number;
  hoverTarget?: HTMLElement | null;
  eager?: boolean;
}): () => void {
  const { container, canvas, prefersReducedMotion, buildSim, onUnsupported, fallbackSize = 224, eager = true } = options;
  const targetEl = options.hoverTarget ?? container;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    onUnsupported?.();
    return () => {};
  }

  const isCoarse = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
  const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, isCoarse ? 1.25 : 1.5) : 1;
  const atlas = new DotSpriteAtlas();

  let sim: DotMatrixSimulation | null = null;
  let animId = 0;
  let lastTime = 0;
  let isVisible = true;
  let isTabVisible = !document.hidden;
  let cachedRect: DOMRect | null = null;
  let lastPointerTime = 0;
  let lastW = 0;
  let lastH = 0;
  let hasDrawnRestBase = false;
  let lastAttrState: "resting" | "active" | "" = "";
  let lastAttrTime = 0;

  const pointer: DotMatrixPointer = {
    active: false,
    pressing: false,
    x: fallbackSize * 0.5,
    y: fallbackSize * 0.5,
    vx: 0,
    vy: 0,
    prevX: fallbackSize * 0.5,
    prevY: fallbackSize * 0.5,
  };

  const syncAttrs = (state: "resting" | "active", energy: number, count: number, now = 0) => {
    if (state !== lastAttrState) {
      lastAttrState = state;
      container.setAttribute("data-dotmatrix-state", state);
      container.setAttribute("data-dotmatrix-energy", energy.toFixed(2));
      container.setAttribute("data-dotmatrix-count", String(count));
      lastAttrTime = now;
      return;
    }
    if (state === "active" && now - lastAttrTime > 80) {
      lastAttrTime = now;
      container.setAttribute("data-dotmatrix-energy", energy.toFixed(2));
    }
  };

  const rebuild = () => {
    const rect = container.getBoundingClientRect();
    const logicalW = Math.max(48, Math.round(rect.width || fallbackSize));
    const logicalH = Math.max(48, Math.round(rect.height || fallbackSize));
    cachedRect = rect;
    lastW = logicalW;
    lastH = logicalH;
    hasDrawnRestBase = false;

    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);

    const nextSim = buildSim(logicalW, logicalH, isCoarse);
    if (!nextSim) {
      onUnsupported?.();
      return;
    }
    sim = nextSim;
    renderDotMatrix(ctx, sim, atlas, dpr);
    hasDrawnRestBase = true;
    lastAttrState = "";
    syncAttrs("resting", 0, sim.count);
  };

  const stepFrame = (now: number) => {
    if (!sim || prefersReducedMotion || !isVisible || !isTabVisible) {
      animId = 0;
      return;
    }

    const dt = lastTime > 0 ? (now - lastTime) / 1000 : 0.016;
    lastTime = now;

    pointer.vx *= 0.84;
    pointer.vy *= 0.84;

    const energy = sim.step(dt, pointer);
    pointer.prevX = pointer.x;
    pointer.prevY = pointer.y;
    renderDotMatrix(ctx, sim, atlas, dpr, 0, 0, 1, 1, hasDrawnRestBase);
    hasDrawnRestBase = true;

    if (sim.isSettled() && !pointer.active) {
      animId = 0;
      lastTime = 0;
      syncAttrs("resting", 0, sim.count, now);
      return;
    }

    syncAttrs("active", energy, sim.count, now);
    animId = requestAnimationFrame(stepFrame);
  };

  const ensureLoop = () => {
    if (prefersReducedMotion || !isVisible || !isTabVisible || !sim) return;
    if (!animId) {
      lastTime = performance.now();
      sim.wake();
      animId = requestAnimationFrame(stepFrame);
    }
  };

  const toLocal = (e: PointerEvent) => {
    if (!cachedRect) cachedRect = container.getBoundingClientRect();
    const rect = cachedRect;
    if (!rect || rect.width < 1 || rect.height < 1 || !sim) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * sim.width,
      y: ((e.clientY - rect.top) / rect.height) * sim.height,
    };
  };

  const onPointerEnter = (e: PointerEvent) => {
    if (prefersReducedMotion) return;
    cachedRect = container.getBoundingClientRect();
    const pt = toLocal(e);
    if (!pt) return;
    pointer.prevX = pt.x;
    pointer.prevY = pt.y;
    pointer.x = pt.x;
    pointer.y = pt.y;
    pointer.vx = 0;
    pointer.vy = 0;
    lastPointerTime = performance.now();
  };

  const onPointerDown = (e: PointerEvent) => {
    if (prefersReducedMotion) return;
    cachedRect = container.getBoundingClientRect();
    const pt = toLocal(e);
    if (!pt) return;
    pointer.active = true;
    pointer.pressing = true;
    pointer.prevX = pt.x;
    pointer.prevY = pt.y;
    pointer.x = pt.x;
    pointer.y = pt.y;
    pointer.vx = 0;
    pointer.vy = 0;
    lastPointerTime = performance.now();
    ensureLoop();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (prefersReducedMotion) return;
    const now = performance.now();
    if (!cachedRect || now - lastPointerTime > 120) cachedRect = container.getBoundingClientRect();
    const pt = toLocal(e);
    if (!pt) return;
    const dt = Math.max(8, now - lastPointerTime) / 1000;
    lastPointerTime = now;
    pointer.prevX = pointer.x;
    pointer.prevY = pointer.y;
    pointer.vx = Math.max(-950, Math.min(950, (pt.x - pointer.x) / dt));
    pointer.vy = Math.max(-950, Math.min(950, (pt.y - pointer.y) / dt));
    pointer.x = pt.x;
    pointer.y = pt.y;
    pointer.active = true;
    ensureLoop();
  };

  const onPointerUp = (e: PointerEvent) => {
    pointer.pressing = false;
    if (isCoarse || e.pointerType !== "mouse") {
      pointer.active = false;
    }
    if (sim && !sim.isSettled()) ensureLoop();
  };

  const onPointerLeave = () => {
    pointer.active = false;
    pointer.pressing = false;
    pointer.vx = 0;
    pointer.vy = 0;
    if (sim && !sim.isSettled()) ensureLoop();
  };

  const onWinPointerMove = (e: PointerEvent) => {
    if (!pointer.active || pointer.pressing) return;
    const rect = targetEl.getBoundingClientRect();
    cachedRect = rect;
    if (
      e.clientX < rect.left - 8 ||
      e.clientX > rect.right + 8 ||
      e.clientY < rect.top - 8 ||
      e.clientY > rect.bottom + 8
    ) {
      onPointerLeave();
    }
  };

  const isNearViewportInitial = () => {
    if (eager) return true;
    const rect = container.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    return rect.bottom >= -900 && rect.top <= vh + 900;
  };

  if (isNearViewportInitial()) {
    rebuild();
  }

  const ro =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver((entries) => {
          for (const entry of entries) {
            const w = Math.round(entry.contentRect.width);
            const h = Math.round(entry.contentRect.height);
            if (w > 16 && h > 16 && (Math.abs(w - lastW) > 4 || Math.abs(h - lastH) > 4)) {
              if (!sim && !isNearViewportInitial()) continue;
              if (animId) {
                cancelAnimationFrame(animId);
                animId = 0;
              }
              rebuild();
            }
          }
        })
      : null;
  ro?.observe(container);

  const io =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(
          (entries) => {
            isVisible = entries.some((entry) => entry.isIntersecting);
            if (isVisible && !sim) {
              rebuild();
            }
            if (!isVisible && animId) {
              cancelAnimationFrame(animId);
              animId = 0;
            } else if (isVisible && sim && !sim.isSettled()) {
              ensureLoop();
            }
          },
          { rootMargin: "1100px 0px", threshold: 0.01 }
        )
      : null;
  io?.observe(container);

  const onVis = () => {
    isTabVisible = !document.hidden;
    if (!isTabVisible && animId) {
      cancelAnimationFrame(animId);
      animId = 0;
    } else if (isTabVisible && sim && !sim.isSettled()) {
      ensureLoop();
    }
  };
  document.addEventListener("visibilitychange", onVis);

  targetEl.addEventListener("pointerenter", onPointerEnter);
  targetEl.addEventListener("pointerdown", onPointerDown);
  targetEl.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointermove", onWinPointerMove, { passive: true });
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
  targetEl.addEventListener("pointerleave", onPointerLeave);

  return () => {
    if (animId) cancelAnimationFrame(animId);
    ro?.disconnect();
    io?.disconnect();
    document.removeEventListener("visibilitychange", onVis);
    targetEl.removeEventListener("pointerenter", onPointerEnter);
    targetEl.removeEventListener("pointerdown", onPointerDown);
    targetEl.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointermove", onWinPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerUp);
    targetEl.removeEventListener("pointerleave", onPointerLeave);
    atlas.clear();
  };
}
