import { describe, expect, it } from "vitest";
import { buildObsidianScrollPaths } from "../../../src/components/exhibit/scrollGeometry";
import { SilkClothSimulation } from "../../../src/components/exhibit/silkClothPhysics";

describe("SilkClothSimulation", () => {
  it("initializes settled with suspended upper roller and weighted mobile lower hem", () => {
    const sim = new SilkClothSimulation(13, 17);
    expect(sim.isSettled()).toBe(true);
    for (let c = 0; c < sim.cols; c++) {
      expect(sim.anchorWeight[c]).toBe(0);
      expect(sim.anchorWeight[(sim.rows - 1) * sim.cols + c]).toBeGreaterThan(0);
    }
  });

  it("deforms locally under press, propagates to lower hem, and recovers elastically after release", () => {
    const sim = new SilkClothSimulation(13, 17);
    sim.wake();

    // Press & drag near center-lower sheet
    for (let k = 0; k < 24; k++) {
      sim.step(0.016, { active: true, pressing: true, x: 278, y: 310, vx: 220, vy: 50 });
    }
    expect(sim.isSettled()).toBe(false);

    const centerIdx = Math.floor(sim.rows / 2) * sim.cols + Math.floor(sim.cols / 2);
    expect(sim.dz[centerIdx]).toBeLessThan(-4);
    // Weighted lower roller responds coherently while top roller stays suspended
    expect(Math.abs(sim.lowerDx)).toBeGreaterThan(0.2);

    for (let c = 0; c < sim.cols; c++) {
      expect(sim.dz[c]).toBe(0);
      expect(sim.dx[c]).toBe(0);
    }

    // Release and step until settled
    let finalEnergy = 1;
    for (let k = 0; k < 300; k++) {
      finalEnergy = sim.step(0.016, { active: false, pressing: false, x: 278, y: 310, vx: 0, vy: 0 });
      if (sim.isSettled()) break;
    }
    expect(finalEnergy).toBe(0);
    expect(sim.isSettled()).toBe(true);
    expect(sim.lowerDx).toBe(0);
  });

  it("resets cleanly and handles resize during active deformation", () => {
    const sim = new SilkClothSimulation(9, 13);
    sim.wake();
    sim.step(0.016, { active: true, pressing: true, x: 200, y: 200, vx: 60, vy: -30 });
    sim.resize(480, 460);
    sim.reset();
    expect(sim.isSettled()).toBe(true);
    expect(sim.dz[Math.floor(sim.count / 2)]).toBe(0);
  });

  it("fits curvilinear scroll silhouette and deforms lateral edges under edge pressure", () => {
    const geo = buildObsidianScrollPaths(556, 520, 1);
    const sim = new SilkClothSimulation(13, 17);
    sim.resize(556, 520, geo);
    const upperShoulderIdx = 2 * sim.cols;
    const midRow = Math.floor(sim.rows / 2);
    const leftIdx = midRow * sim.cols;

    // Boundary vertices conform to the curved scroll silhouette rather than a flat box
    expect(sim.restX[upperShoulderIdx]).toBeGreaterThan(0);
    expect(sim.restX[upperShoulderIdx + (sim.cols - 1)]).toBeLessThan(556);

    sim.wake();
    for (let k = 0; k < 20; k++) {
      sim.step(0.016, { active: true, pressing: true, x: sim.restX[leftIdx] + 10, y: sim.restY[leftIdx], vx: 180, vy: 20 });
    }
    // Lateral silhouette vertex moves inward/outward with the silk, while rollers stay pinned
    expect(Math.abs(sim.dx[leftIdx])).toBeGreaterThan(1.5);
    expect(sim.dz[leftIdx]).toBeLessThan(-2);
    expect(sim.dx[0]).toBe(0);
    expect(sim.dz[0]).toBe(0);
  });
});
