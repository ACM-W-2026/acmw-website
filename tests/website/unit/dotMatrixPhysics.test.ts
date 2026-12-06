import { describe, expect, it } from "vitest";
import { DotMatrixSimulation } from "../../../src/components/emblem/dotMatrixPhysics";

function makeSyntheticDiamondRgba(w: number, h: number): Uint8ClampedArray {
  const rgba = new Uint8ClampedArray(w * h * 4);
  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(w, h) * 0.34;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (Math.abs(x - cx) + Math.abs(y - cy) <= radius) {
        const idx = (y * w + x) * 4;
        rgba[idx] = 21;
        rgba[idx + 1] = 149;
        rgba[idx + 2] = 208;
        rgba[idx + 3] = 255;
      }
    }
  }
  return rgba;
}

describe("DotMatrixSimulation", () => {
  it("deterministically samples alpha silhouette and stays completely still at rest", () => {
    const rgba = makeSyntheticDiamondRgba(200, 200);
    const simA = DotMatrixSimulation.fromRgbaBuffer(rgba, 200, 200, { width: 200, height: 200, spacing: 4 });
    const simB = DotMatrixSimulation.fromRgbaBuffer(rgba, 200, 200, { width: 200, height: 200, spacing: 4 });

    expect(simA.count).toBeGreaterThan(300);
    expect(simA.count).toBe(simB.count);
    expect(simA.homeX[0]).toBe(simB.homeX[0]);
    expect(simA.isSettled()).toBe(true);

    // At rest with inactive pointer, step() does not move any particle
    const energy = simA.step(0.016, { active: false, pressing: false, x: 100, y: 100, vx: 0, vy: 0 });
    expect(energy).toBe(0);
    expect(simA.x[0]).toBe(simA.homeX[0]);
  });

  it("preserves aspect ratio and applies localized repulsion + directional wake", () => {
    const rgba = makeSyntheticDiamondRgba(240, 160);
    const sim = DotMatrixSimulation.fromRgbaBuffer(rgba, 240, 160, {
      width: 240,
      height: 160,
      spacing: 4,
      forceRadius: 28,
      maxDisplacement: 45,
    });
    expect(sim.width / sim.height).toBeCloseTo(1.5, 2);

    // Find a near particle and a far particle
    let nearIdx = -1;
    let farIdx = -1;
    for (let i = 0; i < sim.count; i++) {
      const d = Math.hypot(sim.homeX[i] - 120, sim.homeY[i] - 80);
      if (nearIdx < 0 && d < 12) nearIdx = i;
      if (farIdx < 0 && d > 38) farIdx = i;
    }
    expect(nearIdx).toBeGreaterThanOrEqual(0);
    expect(farIdx).toBeGreaterThanOrEqual(0);

    sim.wake();
    for (let k = 0; k < 12; k++) {
      sim.step(0.016, { active: true, pressing: false, x: 120, y: 80, vx: 420, vy: 0 });
    }
    const nearDisp = Math.hypot(sim.x[nearIdx] - sim.homeX[nearIdx], sim.y[nearIdx] - sim.homeY[nearIdx]);
    const farDisp = Math.hypot(sim.x[farIdx] - sim.homeX[farIdx], sim.y[farIdx] - sim.homeY[farIdx]);
    expect(nearDisp).toBeGreaterThan(4);
    expect(farDisp).toBe(0);
    // Directional sweep imparts positive x momentum
    expect(sim.vx[nearIdx]).toBeGreaterThan(0);
  });

  it("bounds displacement, survives huge dt spikes, exhibits subtle overshoot, and settles to rest", () => {
    const rgba = makeSyntheticDiamondRgba(200, 200);
    const sim = DotMatrixSimulation.fromRgbaBuffer(rgba, 200, 200, {
      width: 200,
      height: 200,
      spacing: 4,
      forceRadius: 70,
      forceStrength: 4500,
      maxDisplacement: 36,
    });

    sim.wake();
    for (let k = 0; k < 15; k++) {
      // Simulate huge frame-delta spike (2.5s) to verify bounded stability
      sim.step(2.5, { active: true, pressing: true, x: 98, y: 98, vx: 600, vy: -300 });
    }

    let maxObserved = 0;
    let trackedIdx = -1;
    for (let i = 0; i < sim.count; i++) {
      const d = Math.hypot(sim.x[i] - sim.homeX[i], sim.y[i] - sim.homeY[i]);
      expect(Number.isFinite(d)).toBe(true);
      expect(d).toBeLessThanOrEqual(36.01);
      if (d > maxObserved) {
        maxObserved = d;
        trackedIdx = i;
      }
    }
    expect(trackedIdx).toBeGreaterThanOrEqual(0);
    const initialDxSign = Math.sign(sim.x[trackedIdx] - sim.homeX[trackedIdx]);
    let sawOvershoot = false;

    for (let k = 0; k < 240; k++) {
      sim.step(0.016, { active: false, pressing: false, x: 98, y: 98, vx: 0, vy: 0 });
      const curDx = sim.x[trackedIdx] - sim.homeX[trackedIdx];
      if (initialDxSign !== 0 && Math.sign(curDx) === -initialDxSign && Math.abs(curDx) > 0.1) {
        sawOvershoot = true;
      }
      if (sim.isSettled()) break;
    }

    expect(sawOvershoot).toBe(true);
    expect(sim.isSettled()).toBe(true);
    expect(sim.x[trackedIdx]).toBe(sim.homeX[trackedIdx]);

    sim.reset();
    expect(sim.isSettled()).toBe(true);
  });

  it("samples pioneer portrait RGBA with luminance contrast and sweeps continuous parting wakes", () => {
    const rgba = makeSyntheticDiamondRgba(160, 160);
    const sim = DotMatrixSimulation.fromPortraitBuffer(rgba, 160, 160, {
      width: 160,
      height: 160,
      spacing: 4,
      forceRadius: 32,
      forceStrength: 2400,
      accentRgb: [237, 36, 122],
    });
    expect(sim.count).toBeGreaterThan(200);

    // Sweeping from x=60 to x=100 should part particles mid-segment around x=80
    let midIdx = -1;
    for (let i = 0; i < sim.count; i++) {
      if (Math.hypot(sim.homeX[i] - 80, sim.homeY[i] - 80) < 6) {
        midIdx = i;
        break;
      }
    }
    expect(midIdx).toBeGreaterThanOrEqual(0);
    sim.wake();
    sim.step(0.016, {
      active: true,
      pressing: false,
      prevX: 60,
      prevY: 80,
      x: 100,
      y: 80,
      vx: 620,
      vy: 0,
    });
    const midVel = Math.hypot(sim.vx[midIdx], sim.vy[midIdx]);
    expect(midVel).toBeGreaterThan(2);
  });

  it("supports sub-2px HD spacing and skips settled distant particles during local cursor wake", () => {
    const rgba = makeSyntheticDiamondRgba(160, 160);
    const hd = DotMatrixSimulation.fromRgbaBuffer(rgba, 160, 160, {
      width: 160,
      height: 160,
      spacing: 1.6,
      forceRadius: 24,
    });
    expect(hd.spacing).toBeCloseTo(1.6, 2);
    expect(hd.count).toBeGreaterThan(1000);

    let distantIdx = -1;
    for (let i = 0; i < hd.count; i++) {
      if (Math.hypot(hd.homeX[i] - 80, hd.homeY[i] - 80) > 36) {
        distantIdx = i;
        break;
      }
    }
    expect(distantIdx).toBeGreaterThanOrEqual(0);
    hd.wake();
    hd.step(0.016, { active: true, pressing: false, x: 80, y: 80, vx: 120, vy: 0 });
    expect(hd.x[distantIdx]).toBe(hd.homeX[distantIdx]);
    expect(hd.y[distantIdx]).toBe(hd.homeY[distantIdx]);
  });

  it("preserves full-color portrait chroma and tracks bounded dirty regions across wake/settle", () => {
    const w = 120;
    const h = 120;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        rgba[idx] = x < 60 ? 220 : 40;
        rgba[idx + 1] = 140;
        rgba[idx + 2] = x < 60 ? 45 : 225;
        rgba[idx + 3] = 255;
      }
    }
    const sim = DotMatrixSimulation.fromPortraitBuffer(rgba, w, h, {
      width: w,
      height: h,
      spacing: 2,
      forceRadius: 24,
      accentRgb: [21, 149, 208],
    });

    let warmLeft = false;
    let coolRight = false;
    for (let i = 0; i < sim.count; i++) {
      if (sim.homeX[i] < 45 && sim.r[i] > sim.b[i] + 35) warmLeft = true;
      if (sim.homeX[i] > 75 && sim.b[i] > sim.r[i] + 35) coolRight = true;
    }
    expect(warmLeft).toBe(true);
    expect(coolRight).toBe(true);

    sim.wake();
    sim.step(0.016, { active: true, pressing: false, x: 60, y: 60, vx: 180, vy: 0 });
    expect(sim.hasActiveBounds).toBe(true);
    expect(sim.dirtyMaxX - sim.dirtyMinX).toBeLessThan(w * 0.8);
  });
});
