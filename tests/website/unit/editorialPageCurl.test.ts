import { describe, expect, it } from "vitest";
import { constrainCorner, curl, reflect } from "@/sections/editorial/pageCurl";

const area = (poly: { x: number; y: number }[]) =>
  Math.abs(poly.reduce((sum, p, i) => {
    const q = poly[(i + 1) % poly.length];
    return sum + p.x * q.y - q.x * p.y;
  }, 0)) / 2;

describe("Gazette page curl geometry", () => {
  const w = 400;
  const h = 560;

  it("lifts nothing while the corner is still in place", () => {
    const shape = curl(w, h, h, { x: w, y: h });
    expect(shape.fold).toBeNull();
    expect(area(shape.flat)).toBeCloseTo(w * h);
    expect(shape.lifted).toHaveLength(0);
  });

  it("splits the page into flat and lifted parts that add up to the whole page", () => {
    const shape = curl(w, h, h, { x: 250, y: 420 });
    expect(shape.fold).not.toBeNull();
    expect(area(shape.flat) + area(shape.lifted)).toBeCloseTo(w * h);
    expect(area(shape.lifted)).toBeGreaterThan(0);
  });

  it("lifts the whole page once the corner is turned over to the other side", () => {
    const shape = curl(w, h, h, { x: -w, y: h });
    expect(area(shape.lifted)).toBeCloseTo(w * h);
    // Turned over, the outer edge lands mirrored across the spine.
    const landed = reflect({ x: w, y: 100 }, shape.fold!);
    expect(landed.x).toBeCloseTo(-w);
    expect(landed.y).toBeCloseTo(100);
  });

  it("moves the pulled corner exactly onto the pointer", () => {
    const p = { x: 180, y: 380 };
    const shape = curl(w, h, h, p);
    const corner = reflect({ x: w, y: h }, shape.fold!);
    expect(corner.x).toBeCloseTo(p.x);
    expect(corner.y).toBeCloseTo(p.y);
  });

  it("keeps the corner within reach of the spine, as bound paper would", () => {
    const p = constrainCorner({ x: 900, y: -700 }, w, h, h);
    expect(Math.hypot(p.x, p.y - h)).toBeLessThanOrEqual(w + 1e-6);
    expect(Math.hypot(p.x, p.y)).toBeLessThanOrEqual(Math.hypot(w, h) + 1e-6);
  });
});
