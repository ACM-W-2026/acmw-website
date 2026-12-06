/**
 * Interactive 2.5D Hanging Celestial Silk Cloth Physics & Affine Mesh Renderer
 * Zero external 3D/WebGL dependencies.
 *
 * Models the scroll as a continuous tensioned tapestry suspended from the upper
 * roller, with structural warp/weft, diagonal shear, and 2-hop bending
 * constraints, plus a weighted mobile lower hem/roller with real inertia.
 */

import { getJacquardSilkSurfaceCanvas, type ScrollGeometryResult } from "./scrollGeometry";

export interface ClothPointerInput {
  active: boolean;
  pressing: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  prevX?: number;
  prevY?: number;
  grabbed?: boolean;
  grabDx?: number;
  grabDy?: number;
  enterPulse?: number;
}

const FIXED_DT = 1 / 60;
const MAX_SUBSTEPS = 3;
const CONSTRAINT_ITERS = 4;

export class SilkClothSimulation {
  readonly cols: number;
  readonly rows: number;
  readonly count: number;

  readonly restX: Float32Array;
  readonly restY: Float32Array;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly z: Float32Array;
  readonly prevX: Float32Array;
  readonly prevY: Float32Array;
  readonly prevZ: Float32Array;

  readonly dx: Float32Array;
  readonly dy: Float32Array;
  readonly dz: Float32Array;
  readonly anchorWeight: Float32Array;
  readonly homeStiffScale: Float32Array;

  // Coupled roller/hem inertia state
  lowerDx = 0;
  lowerDy = 0;
  lowerTiltDeg = 0;
  upperTiltDeg = 0;

  private cA: Uint16Array = new Uint16Array(0);
  private cB: Uint16Array = new Uint16Array(0);
  private cLen: Float32Array = new Float32Array(0);
  private cStiff: Float32Array = new Float32Array(0);
  private cCount = 0;

  private accumulator = 0;
  private width = 556;
  private height = 520;
  private settled = true;

  constructor(cols = 13, rows = 17) {
    this.cols = cols;
    this.rows = rows;
    this.count = cols * rows;
    this.restX = new Float32Array(this.count);
    this.restY = new Float32Array(this.count);
    this.x = new Float32Array(this.count);
    this.y = new Float32Array(this.count);
    this.z = new Float32Array(this.count);
    this.prevX = new Float32Array(this.count);
    this.prevY = new Float32Array(this.count);
    this.prevZ = new Float32Array(this.count);
    this.dx = new Float32Array(this.count);
    this.dy = new Float32Array(this.count);
    this.dz = new Float32Array(this.count);
    this.anchorWeight = new Float32Array(this.count);
    this.homeStiffScale = new Float32Array(this.count);
    this.resize(this.width, this.height);
  }

  private sampleEdgeX(points: { x: number; y: number }[], v: number, fallbackX: number): number {
    if (!points.length) return fallbackX;
    if (points.length === 1) return points[0].x;
    const f = Math.max(0, Math.min(1, v)) * (points.length - 1);
    const i0 = Math.floor(f);
    const i1 = Math.min(points.length - 1, i0 + 1);
    const t = f - i0;
    return points[i0].x + (points[i1].x - points[i0].x) * t;
  }

  resize(width: number, height: number, geo?: ScrollGeometryResult | null): void {
    this.width = Math.max(200, width);
    this.height = Math.max(200, height);

    for (let r = 0; r < this.rows; r++) {
      const v = r / (this.rows - 1);
      const xLeft = geo ? this.sampleEdgeX(geo.leftEdgePoints, v, 0) : 0;
      const xRight = geo ? this.sampleEdgeX(geo.rightEdgePoints, v, this.width) : this.width;
      const vTaper = Math.sin(Math.PI * v);

      for (let c = 0; c < this.cols; c++) {
        const idx = r * this.cols + c;
        const uFrac = c / (this.cols - 1);
        const rx = xLeft + (xRight - xLeft) * uFrac;
        const ry = v * this.height;
        this.restX[idx] = rx;
        this.restY[idx] = ry;

        if (r === 0) {
          // Upper edge suspended from the top roller
          this.anchorWeight[idx] = 0;
          this.homeStiffScale[idx] = 1;
        } else if (r === this.rows - 1) {
          // Weighted lower roller hem: coupled inertia swinging gently with sheet pulls
          this.anchorWeight[idx] = 0.44;
          this.homeStiffScale[idx] = 0.56;
        } else if (c === 0 || c === this.cols - 1) {
          // Lateral curved borders deform gracefully while keeping typography anchored
          this.anchorWeight[idx] = 0.58 + 0.34 * vTaper;
          this.homeStiffScale[idx] = 0.48;
        } else {
          // Calm silk bed: stiffer central reading area so copy stays effortless to read
          const inReadingCore = uFrac >= 0.22 && uFrac <= 0.78 && v >= 0.18 && v <= 0.82;
          const uTaper = Math.sin(Math.PI * uFrac);
          this.anchorWeight[idx] = 0.72 + 0.22 * Math.min(1, vTaper * 1.1) * (0.4 + 0.6 * uTaper);
          this.homeStiffScale[idx] = inReadingCore ? 1.18 : 0.52;
        }
      }
    }

    this.buildConstraints();
    this.reset();
  }

  private buildConstraints(): void {
    const cols = this.cols;
    const rows = this.rows;
    const maxConstraints = rows * cols * 6;
    const aArr = new Uint16Array(maxConstraints);
    const bArr = new Uint16Array(maxConstraints);
    const lenArr = new Float32Array(maxConstraints);
    const stiffArr = new Float32Array(maxConstraints);
    let count = 0;

    const add = (a: number, b: number, stiff: number) => {
      if (this.anchorWeight[a] === 0 && this.anchorWeight[b] === 0) return;
      const dx = this.restX[b] - this.restX[a];
      const dy = this.restY[b] - this.restY[a];
      aArr[count] = a;
      bArr[count] = b;
      lenArr[count] = Math.hypot(dx, dy);
      stiffArr[count] = stiff;
      count++;
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        // Balanced hanging warp tension with silky fluid weft/shear & smooth 2-hop bending
        if (c + 1 < cols) add(i, i + 1, 0.52);
        if (r + 1 < rows) add(i, i + cols, 0.78);
        if (c + 1 < cols && r + 1 < rows) add(i, i + cols + 1, 0.36);
        if (c - 1 >= 0 && r + 1 < rows) add(i, i + cols - 1, 0.36);
        if (c + 2 < cols) add(i, i + 2, 0.28);
        if (r + 2 < rows) add(i, i + cols * 2, 0.32);
      }
    }

    this.cA = aArr.subarray(0, count);
    this.cB = bArr.subarray(0, count);
    this.cLen = lenArr.subarray(0, count);
    this.cStiff = stiffArr.subarray(0, count);
    this.cCount = count;
  }

  reset(): void {
    for (let i = 0; i < this.count; i++) {
      const rx = this.restX[i];
      const ry = this.restY[i];
      this.x[i] = rx;
      this.y[i] = ry;
      this.z[i] = 0;
      this.prevX[i] = rx;
      this.prevY[i] = ry;
      this.prevZ[i] = 0;
      this.dx[i] = 0;
      this.dy[i] = 0;
      this.dz[i] = 0;
    }
    this.lowerDx = 0;
    this.lowerDy = 0;
    this.lowerTiltDeg = 0;
    this.upperTiltDeg = 0;
    this.accumulator = 0;
    this.settled = true;
  }

  isSettled(): boolean {
    return this.settled;
  }

  wake(): void {
    this.settled = false;
  }

  private stepFixed(pointer: ClothPointerInput): void {
    const dt = FIXED_DT;
    const dt2 = dt * dt;
    const damping = pointer.active ? 0.922 : 0.904;
    const kHomeXY = pointer.active ? 32 : 42;
    const kHomeZ = pointer.active ? 68 : 86;

    const speed = Math.hypot(pointer.vx, pointer.vy);
    const isMoving = speed >= 10;
    const isGrabDrag = !!(pointer.grabbed || (pointer.pressing && isMoving));
    const pulse = pointer.enterPulse ?? 0;

    const radius = isGrabDrag ? 235 : isMoving ? 180 : 125;
    const radiusSq = radius * radius;
    const targetDepth = isGrabDrag
      ? -26
      : pointer.pressing
        ? -14
        : isMoving
          ? -11 - Math.min(8, speed * 0.018)
          : pulse > 0.02
            ? -8 * pulse
            : 0;
    const pullStrength = isGrabDrag ? 0.28 : pointer.pressing ? 0.10 : isMoving ? 0.12 : 0;
    const dragGain = isGrabDrag ? 0.95 : isMoving ? 0.52 : 0;
    const grabDx = isGrabDrag ? Math.max(-26, Math.min(26, pointer.grabDx ?? 0)) : 0;
    const grabDy = isGrabDrag ? Math.max(-18, Math.min(18, pointer.grabDy ?? 0)) : 0;

    const prevPx = pointer.prevX ?? pointer.x;
    const prevPy = pointer.prevY ?? pointer.y;
    const segX = pointer.x - prevPx;
    const segY = pointer.y - prevPy;
    const segLenSq = segX * segX + segY * segY;

    for (let i = 0; i < this.count; i++) {
      const w = this.anchorWeight[i];
      if (w <= 0) continue;

      const curX = this.x[i];
      const curY = this.y[i];
      const curZ = this.z[i];

      const vx = (curX - this.prevX[i]) * damping;
      const vy = (curY - this.prevY[i]) * damping;
      const vz = (curZ - this.prevZ[i]) * damping;

      this.prevX[i] = curX;
      this.prevY[i] = curY;
      this.prevZ[i] = curZ;

      const kScale = this.homeStiffScale[i];
      let ax = (this.restX[i] - curX) * kHomeXY * kScale;
      // Subtle hanging gravity pull balanced by warp constraints
      let ay = (this.restY[i] - curY) * kHomeXY * kScale + 12 * w;
      let az = -curZ * kHomeZ * kScale;

      if (pointer.active) {
        let cx = pointer.x;
        let cy = pointer.y;
        if (segLenSq > 0.25) {
          const tSeg = Math.max(0, Math.min(1, ((curX - prevPx) * segX + (curY - prevPy) * segY) / segLenSq));
          cx = prevPx + segX * tSeg;
          cy = prevPy + segY * tSeg;
        }
        const px = curX - cx;
        const py = curY - cy;
        const d2 = px * px + py * py;
        if (d2 < radiusSq) {
          const dist = Math.sqrt(d2);
          const falloff = 1 - dist / radius;
          const smooth = falloff * falloff * (3 - 2 * falloff);
          const billow = Math.sin(falloff * Math.PI) * (isGrabDrag ? 8 : isMoving ? 4.5 : 2);
          az += (targetDepth + billow - curZ) * 165 * smooth * w;
          ax += (-px * pullStrength * 52 + pointer.vx * dragGain * 11 + grabDx * 96) * smooth * w;
          ay += (-py * pullStrength * 52 + pointer.vy * dragGain * 11 + grabDy * 96) * smooth * w;
        }
      }

      this.x[i] = curX + vx + ax * dt2;
      this.y[i] = curY + vy + ay * dt2;
      this.z[i] = curZ + vz + az * dt2;
    }

    // Position-based structural, shear, and bending constraint relaxation
    for (let iter = 0; iter < CONSTRAINT_ITERS; iter++) {
      for (let c = 0; c < this.cCount; c++) {
        const ia = this.cA[c];
        const ib = this.cB[c];
        const wa = this.anchorWeight[ia];
        const wb = this.anchorWeight[ib];
        const wSum = wa + wb;
        if (wSum <= 0) continue;

        const ddx = this.x[ib] - this.x[ia];
        const ddy = this.y[ib] - this.y[ia];
        const ddz = this.z[ib] - this.z[ia];
        const dist = Math.hypot(ddx, ddy, ddz);
        if (dist < 1e-5) continue;

        const diff = ((dist - this.cLen[c]) / dist) * this.cStiff[c];
        const corrX = ddx * diff;
        const corrY = ddy * diff;
        const corrZ = ddz * diff;

        const fa = wa / wSum;
        const fb = wb / wSum;

        if (wa > 0) {
          this.x[ia] += corrX * fa;
          this.y[ia] += corrY * fa;
          this.z[ia] += corrZ * fa;
        }
        if (wb > 0) {
          this.x[ib] -= corrX * fb;
          this.y[ib] -= corrY * fb;
          this.z[ib] -= corrZ * fb;
        }
      }
    }

    // Weighted rigid-bar hem projection for the lower roller row (r = rows - 1)
    const botRowStart = (this.rows - 1) * this.cols;
    const midX = this.width * 0.5;
    let sumDx = 0;
    let sumDy = 0;
    let numTilt = 0;
    let denTilt = 0;
    for (let c = 0; c < this.cols; c++) {
      const idx = botRowStart + c;
      const rx = this.restX[idx] - midX;
      sumDx += this.x[idx] - this.restX[idx];
      sumDy += this.y[idx] - this.restY[idx];
      numTilt += rx * (this.y[idx] - this.restY[idx]);
      denTilt += rx * rx;
    }
    const meanBotDx = Math.max(-16, Math.min(16, sumDx / this.cols));
    const meanBotDy = Math.max(-8, Math.min(10, sumDy / this.cols));
    const tiltSlope = denTilt > 1 ? Math.max(-0.036, Math.min(0.036, numTilt / denTilt)) : 0;

    for (let c = 0; c < this.cols; c++) {
      const idx = botRowStart + c;
      const rx = this.restX[idx] - midX;
      this.x[idx] = this.restX[idx] + meanBotDx;
      this.y[idx] = this.restY[idx] + meanBotDy + rx * tiltSlope;
      this.z[idx] *= 0.35;
    }

    this.lowerDx = meanBotDx;
    this.lowerDy = meanBotDy;
    this.lowerTiltDeg = (tiltSlope * 180) / Math.PI;

    // Bound excursions gently to keep text crisp and legible
    for (let i = 0; i < this.count; i++) {
      if (this.anchorWeight[i] <= 0) continue;
      const rx = this.restX[i];
      const ry = this.restY[i];
      this.x[i] = Math.max(rx - 28, Math.min(rx + 28, this.x[i]));
      this.y[i] = Math.max(ry - 22, Math.min(ry + 22, this.y[i]));
      this.z[i] = Math.max(-30, Math.min(18, this.z[i]));
    }
  }

  /**
   * Advances hanging-cloth Verlet physics with bounded fixed-timestep catch-up.
   */
  step(dtRaw: number, pointer: ClothPointerInput): number {
    const dt = Math.min(0.05, Math.max(0.004, dtRaw));
    this.accumulator += dt;
    let steps = 0;
    while (this.accumulator >= FIXED_DT && steps < MAX_SUBSTEPS) {
      this.stepFixed(pointer);
      this.accumulator -= FIXED_DT;
      steps++;
    }
    if (steps === 0) {
      this.stepFixed(pointer);
      this.accumulator = 0;
    }

    let energy = 0;
    let settleMetric = 0;
    let sumLateral = 0;
    const invKHomeXY = 1 / (pointer.active ? 32 : 42);
    for (let i = 0; i < this.count; i++) {
      const idxDx = this.x[i] - this.restX[i];
      const idxDy = this.y[i] - this.restY[i];
      const idxDz = this.z[i];
      this.dx[i] = idxDx;
      this.dy[i] = idxDy;
      this.dz[i] = idxDz;
      sumLateral += idxDx;
      const vx = (this.x[i] - this.prevX[i]) * 2.4;
      const vy = (this.y[i] - this.prevY[i]) * 2.4;
      const vz = (this.z[i] - this.prevZ[i]) * 2.4;
      const sagY = (12 * this.anchorWeight[i]) * (invKHomeXY / Math.max(0.2, this.homeStiffScale[i]));
      const excessDy = Math.max(0, Math.abs(idxDy) - sagY * 1.15);
      energy += Math.abs(idxDx) + Math.abs(idxDy) + Math.abs(idxDz) + Math.abs(vx) + Math.abs(vy) + Math.abs(vz);
      settleMetric += Math.abs(idxDx) + excessDy + Math.abs(idxDz) + Math.abs(vx) + Math.abs(vy) + Math.abs(vz);
    }

    this.upperTiltDeg = Math.max(-1.8, Math.min(1.8, (sumLateral / Math.max(1, this.count)) * 0.11));

    const meanEnergy = energy / Math.max(1, this.count);
    const meanSettle = settleMetric / Math.max(1, this.count);
    const isStationaryHover =
      !pointer.pressing &&
      !pointer.grabbed &&
      Math.hypot(pointer.vx, pointer.vy) < 1.8 &&
      (pointer.enterPulse ?? 0) < 0.02;
    if ((!pointer.active || isStationaryHover) && meanSettle < 0.085) {
      this.reset();
      return 0;
    }
    this.settled = false;
    return meanEnergy;
  }
}

/**
 * Bakes the full resting Celestial Jacquard silk + gold botanical embroidery
 * onto a single offscreen HTMLCanvasElement once per (width, height, themeId).
 */
export function bakeJacquardMasterCanvas(
  width: number,
  height: number,
  themeId: string,
  geo: ScrollGeometryResult
): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const w = Math.max(240, Math.round(width));
  const h = Math.max(260, Math.round(height));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const clipPath = new Path2D(geo.sheetPath);
  ctx.save();
  ctx.clip(clipPath);

  const surfaceCanvas = getJacquardSilkSurfaceCanvas(w, h, themeId);
  if (surfaceCanvas) {
    ctx.drawImage(surfaceCanvas, 0, 0, w, h);
  } else {
    ctx.fillStyle = "#040812";
    ctx.fillRect(0, 0, w, h);
  }

  // Subtle woven silk warp/weft grain matching .cj-static-silk brightness
  ctx.fillStyle = "rgba(110, 168, 214, 0.018)";
  for (let x = 0; x < w; x += 4) {
    ctx.fillRect(x, 0, 1, h);
  }
  ctx.fillStyle = "rgba(196, 220, 242, 0.014)";
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1);
  }

  // Roller top & bottom cylindrical contact shadows
  const endShadow = ctx.createLinearGradient(0, 0, 0, h);
  endShadow.addColorStop(0, "rgba(1, 3, 8, 0.94)");
  endShadow.addColorStop(0.035, "rgba(56, 189, 248, 0.10)");
  endShadow.addColorStop(0.09, "rgba(2, 5, 12, 0.36)");
  endShadow.addColorStop(0.19, "rgba(0, 0, 0, 0)");
  endShadow.addColorStop(0.81, "rgba(0, 0, 0, 0)");
  endShadow.addColorStop(0.91, "rgba(2, 5, 12, 0.36)");
  endShadow.addColorStop(0.965, "rgba(56, 189, 248, 0.08)");
  endShadow.addColorStop(1, "rgba(1, 3, 8, 0.94)");
  ctx.fillStyle = endShadow;
  ctx.fillRect(0, 0, w, h);

  // Celestial Jacquard Antique Gold Embroidery
  const goldGrad = ctx.createLinearGradient(0, 0, w, h);
  goldGrad.addColorStop(0, "#8C621D");
  goldGrad.addColorStop(0.3, "#D4A35A");
  goldGrad.addColorStop(0.52, "#FEF08A");
  goldGrad.addColorStop(0.75, "#C8933A");
  goldGrad.addColorStop(1, "#78501A");

  const drawWithRelief = (pathStr: string, lineWidth: number, dash?: number[], offsetX = 0) => {
    if (!pathStr) return;
    const p = new Path2D(pathStr);
    ctx.save();
    if (offsetX !== 0) ctx.translate(offsetX, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (dash) ctx.setLineDash(dash);
    ctx.translate(1.1, 1.4);
    ctx.strokeStyle = "rgba(1, 2, 5, 0.78)";
    ctx.lineWidth = lineWidth + 0.7;
    ctx.stroke(p);
    ctx.translate(-1.1, -1.4);
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = lineWidth;
    ctx.stroke(p);
    ctx.restore();
  };

  drawWithRelief(geo.leftLatticePath, 1.0, [2.2, 1.8]);
  drawWithRelief(geo.rightLatticePath, 1.0, [2.2, 1.8]);
  drawWithRelief(geo.leftVinePath, 2.1);
  drawWithRelief(geo.rightVinePath, 2.1);
  drawWithRelief(geo.leftTendrilPath, 0.95, [3.5, 2]);
  drawWithRelief(geo.rightTendrilPath, 0.95, [3.5, 2]);

  // Restrained corner constellations (reduced floral clutter)
  for (const c of [
    { x: 30, y: 24, sx: 1, sy: 1 },
    { x: w - 30, y: 24, sx: -1, sy: 1 },
    { x: 30, y: h - 24, sx: 1, sy: -1 },
    { x: w - 30, y: h - 24, sx: -1, sy: -1 },
  ]) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.sx, c.sy);
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 1.1;
    ctx.setLineDash([2.5, 1.5]);
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.lineTo(12, 14);
    ctx.lineTo(28, 18);
    ctx.lineTo(42, 6);
    ctx.lineTo(58, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.arc(12, 14, 2.1, 0, Math.PI * 2);
    ctx.arc(28, 18, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.arc(0, 28, 1.9, 0, Math.PI * 2);
    ctx.arc(58, 10, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawWithRelief(geo.leftRimPath, 2.3, undefined, 1.2);
  drawWithRelief(geo.rightRimPath, 2.3, undefined, -1.2);

  ctx.restore();
  return canvas;
}

export interface ClothRenderCache {
  srcData: Uint8ClampedArray;
  src32: Uint32Array;
  srcW: number;
  srcH: number;
  dstImgData: ImageData;
  dst32: Uint32Array;
  dstW: number;
  dstH: number;
  renderScale: number;
  vertShade: Float32Array;
}

export function createClothRenderCache(
  masterTex: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  sim: SilkClothSimulation,
  padX: number,
  renderScale = 0.5
): ClothRenderCache | null {
  const s = Math.max(0.35, Math.min(1, renderScale));
  const srcW = Math.max(80, Math.round(masterTex.width * s));
  const srcH = Math.max(80, Math.round(masterTex.height * s));

  const scaled = document.createElement("canvas");
  scaled.width = srcW;
  scaled.height = srcH;
  const mctx = scaled.getContext("2d");
  if (!mctx) return null;
  mctx.imageSmoothingEnabled = true;
  mctx.drawImage(masterTex, 0, 0, srcW, srcH);

  const srcData = mctx.getImageData(0, 0, srcW, srcH).data;
  const src32 = new Uint32Array(srcData.buffer, srcData.byteOffset, srcData.byteLength >> 2);
  const dstW = srcW + Math.round(padX * 2 * s);
  const dstH = srcH;
  const dstImgData = ctx.createImageData(dstW, dstH);
  const dst32 = new Uint32Array(
    dstImgData.data.buffer,
    dstImgData.data.byteOffset,
    dstImgData.data.byteLength >> 2
  );
  return {
    srcData,
    src32,
    srcW,
    srcH,
    dstImgData,
    dst32,
    dstW,
    dstH,
    renderScale: s,
    vertShade: new Float32Array(sim.count),
  };
}

function rasterizeTexturedTriangle(
  dst: Uint8ClampedArray,
  dst32: Uint32Array,
  dstW: number,
  dstH: number,
  src: Uint8ClampedArray,
  src32: Uint32Array,
  srcW: number,
  srcH: number,
  ax: number,
  ay: number,
  au: number,
  av: number,
  as: number,
  bx: number,
  by: number,
  bu: number,
  bv: number,
  bs: number,
  cx: number,
  cy: number,
  cu: number,
  cv: number,
  cs: number
): void {
  // Sort vertices by ascending Y (a <= b <= c)
  if (ay > by) {
    let t = ax; ax = bx; bx = t;
    t = ay; ay = by; by = t;
    t = au; au = bu; bu = t;
    t = av; av = bv; bv = t;
    t = as; as = bs; bs = t;
  }
  if (ay > cy) {
    let t = ax; ax = cx; cx = t;
    t = ay; ay = cy; cy = t;
    t = au; au = cu; cu = t;
    t = av; av = cv; cv = t;
    t = as; as = cs; cs = t;
  }
  if (by > cy) {
    let t = bx; bx = cx; cx = t;
    t = by; by = cy; cy = t;
    t = bu; bu = cu; cu = t;
    t = bv; bv = cv; cv = t;
    t = bs; bs = cs; cs = t;
  }

  const totalH = cy - ay;
  if (totalH < 0.01) return;

  const yStart = Math.max(0, Math.ceil(ay));
  const yEnd = Math.min(dstH - 1, Math.floor(cy));
  const invTotalH = 1 / totalH;
  const maxSrcX = srcW - 1;
  const maxSrcY = srcH - 1;
  const flatShade = Math.abs(as) < 0.008 && Math.abs(bs) < 0.008 && Math.abs(cs) < 0.008;

  for (let iy = yStart; iy <= yEnd; iy++) {
    const tAC = (iy - ay) * invTotalH;
    let xL = ax + (cx - ax) * tAC;
    let uL = au + (cu - au) * tAC;
    let vL = av + (cv - av) * tAC;
    let sL = as + (cs - as) * tAC;

    let xR: number;
    let uR: number;
    let vR: number;
    let sR: number;
    if (iy < by) {
      const segH = Math.max(0.01, by - ay);
      const tAB = (iy - ay) / segH;
      xR = ax + (bx - ax) * tAB;
      uR = au + (bu - au) * tAB;
      vR = av + (bv - av) * tAB;
      sR = as + (bs - as) * tAB;
    } else {
      const segH = Math.max(0.01, cy - by);
      const tBC = (iy - by) / segH;
      xR = bx + (cx - bx) * tBC;
      uR = bu + (cu - bu) * tBC;
      vR = bv + (cv - bv) * tBC;
      sR = bs + (cs - bs) * tBC;
    }

    if (xL > xR) {
      let t = xL; xL = xR; xR = t;
      t = uL; uL = uR; uR = t;
      t = vL; vL = vR; vR = t;
      t = sL; sL = sR; sR = t;
    }

    const spanX = xR - xL;
    if (spanX < 0.01) continue;
    const invSpan = 1 / spanX;
    const du = (uR - uL) * invSpan;
    const dv = (vR - vL) * invSpan;
    const ds = (sR - sL) * invSpan;

    const ixStart = Math.max(0, Math.ceil(xL));
    const ixEnd = Math.min(dstW - 1, Math.floor(xR));
    const dx0 = ixStart - xL;
    let u = uL + du * dx0;
    let v = vL + dv * dx0;
    let dIdx = iy * dstW + ixStart;

    if (flatShade) {
      for (let ix = ixStart; ix <= ixEnd; ix++, dIdx++, u += du, v += dv) {
        const sx = u < 0 ? 0 : u >= maxSrcX ? maxSrcX : (u + 0.5) | 0;
        const sy = v < 0 ? 0 : v >= maxSrcY ? maxSrcY : (v + 0.5) | 0;
        const px32 = src32[sy * srcW + sx];
        if ((px32 >>> 24) > 4) {
          dst32[dIdx] = px32;
        }
      }
      continue;
    }

    let s = sL + ds * dx0;
    let dp = dIdx * 4;
    for (let ix = ixStart; ix <= ixEnd; ix++, dIdx++, dp += 4, u += du, v += dv, s += ds) {
      const sx = u < 0 ? 0 : u >= maxSrcX ? maxSrcX : (u + 0.5) | 0;
      const sy = v < 0 ? 0 : v >= maxSrcY ? maxSrcY : (v + 0.5) | 0;
      const sOff = sy * srcW + sx;
      if (s > -0.008 && s < 0.008) {
        const px32 = src32[sOff];
        if ((px32 >>> 24) > 4) dst32[dIdx] = px32;
        continue;
      }
      const sp = sOff * 4;
      const sa = src[sp + 3];
      if (sa <= 4) continue;

      let r = src[sp];
      let g = src[sp + 1];
      let b = src[sp + 2];
      if (s >= 0.008) {
        r = Math.min(255, (r + s * 36) | 0);
        g = Math.min(255, (g + s * 72) | 0);
        b = Math.min(255, (b + s * 116) | 0);
      } else {
        const mul = s < -0.45 ? 0.55 : 1 + s;
        r = (r * mul) | 0;
        g = (g * mul) | 0;
        b = (b * mul) | 0;
      }
      dst[dp] = r;
      dst[dp + 1] = g;
      dst[dp + 2] = b;
      dst[dp + 3] = sa;
    }
  }
}

export function renderDeformedClothMesh(
  ctx: CanvasRenderingContext2D,
  sim: SilkClothSimulation,
  masterTex: HTMLCanvasElement,
  cache: ClothRenderCache | null,
  padX = 0
): void {
  if (sim.isSettled() || !cache) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const cw = cache ? cache.dstW : masterTex.width + padX * 2;
    const ch = cache ? cache.dstH : masterTex.height;
    const padScaled = cache ? Math.round(padX * cache.renderScale) : padX;
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(masterTex, padScaled, 0, cw - padScaled * 2, ch);
    return;
  }

  const cols = sim.cols;
  const rows = sim.rows;
  const sScale = cache.renderScale;
  const vertShade = cache.vertShade;
  for (let r = 0; r < rows; r++) {
    const uRowFactor = r / (rows - 1);
    const topBottomMask = Math.min(1, Math.min(uRowFactor, 1 - uRowFactor) * 4.5);
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const lIdx = c > 0 ? i - 1 : i;
      const rIdx = c < cols - 1 ? i + 1 : i;
      const uIdx = r > 0 ? i - cols : i;
      const dIdx = r < rows - 1 ? i + cols : i;
      const dzdx = (sim.dz[rIdx] - sim.dz[lIdx]) * 0.05;
      const dzdy = (sim.dz[dIdx] - sim.dz[uIdx]) * 0.05;
      const u = c / (cols - 1);
      const distCenter = Math.abs(u - 0.5);
      // Zero positive specular wash over the central text column (|u - 0.5| <= 0.25)
      const rimMask = Math.max(0, Math.min(1, (distCenter - 0.25) / 0.23)) * topBottomMask;
      const creaseMask = 0.24 + 0.76 * rimMask;
      const shade = -dzdx * 0.65 - dzdy * 0.75;
      if (shade > 0.04 && rimMask > 0.01) {
        vertShade[i] = Math.min(0.22, shade * 0.28 * rimMask);
      } else if (shade < -0.04) {
        vertShade[i] = -Math.min(0.42, -shade * 0.52 * creaseMask);
      } else {
        vertShade[i] = 0;
      }
    }
  }

  cache.dst32.fill(0);
  const dstBuf = cache.dstImgData.data;
  const srcBuf = cache.srcData;
  const dst32 = cache.dst32;
  const src32 = cache.src32;

  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const i00 = r * cols + c;
      const i10 = i00 + 1;
      const i01 = i00 + cols;
      const i11 = i01 + 1;

      const u00 = sim.restX[i00] * sScale;
      const v00 = sim.restY[i00] * sScale;
      const u10 = sim.restX[i10] * sScale;
      const v10 = sim.restY[i10] * sScale;
      const u01 = sim.restX[i01] * sScale;
      const v01 = sim.restY[i01] * sScale;
      const u11 = sim.restX[i11] * sScale;
      const v11 = sim.restY[i11] * sScale;

      const x00 = (sim.x[i00] + padX) * sScale;
      const y00 = (sim.y[i00] + sim.dz[i00] * 0.22) * sScale;
      const x10 = (sim.x[i10] + padX) * sScale;
      const y10 = (sim.y[i10] + sim.dz[i10] * 0.22) * sScale;
      const x01 = (sim.x[i01] + padX) * sScale;
      const y01 = (sim.y[i01] + sim.dz[i01] * 0.22) * sScale;
      const x11 = (sim.x[i11] + padX) * sScale;
      const y11 = (sim.y[i11] + sim.dz[i11] * 0.22) * sScale;

      const s00 = vertShade[i00];
      const s10 = vertShade[i10];
      const s01 = vertShade[i01];
      const s11 = vertShade[i11];

      rasterizeTexturedTriangle(
        dstBuf, dst32, cache.dstW, cache.dstH, srcBuf, src32, cache.srcW, cache.srcH,
        x00, y00, u00, v00, s00,
        x10, y10, u10, v10, s10,
        x11, y11, u11, v11, s11
      );
      rasterizeTexturedTriangle(
        dstBuf, dst32, cache.dstW, cache.dstH, srcBuf, src32, cache.srcW, cache.srcH,
        x00, y00, u00, v00, s00,
        x11, y11, u11, v11, s11,
        x01, y01, u01, v01, s01
      );
    }
  }

  ctx.putImageData(cache.dstImgData, 0, 0);
}
