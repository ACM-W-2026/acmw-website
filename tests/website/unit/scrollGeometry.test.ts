import { describe, expect, it, vi } from "vitest";
import { buildObsidianScrollPaths, getSilkWeaveDataUrl } from "../../../src/components/exhibit/scrollGeometry";

describe("scrollGeometry", () => {
  it("evolves spanWidth, spanHeight, and bowed edges continuously with morphProgress", () => {
    const p25 = buildObsidianScrollPaths(556, 520, 0.25);
    const p50 = buildObsidianScrollPaths(556, 520, 0.5);
    const p75 = buildObsidianScrollPaths(556, 520, 0.75);
    const p100 = buildObsidianScrollPaths(556, 520, 1.0);

    expect(p25.spanWidth).toBeLessThan(p50.spanWidth);
    expect(p50.spanWidth).toBeLessThan(p75.spanWidth);
    expect(p75.spanWidth).toBeLessThan(p100.spanWidth);
    expect(p25.spanHeight).toBeLessThan(p50.spanHeight);
    expect(p50.spanHeight).toBeLessThan(p100.spanHeight);

    expect(p100.leftEdgePoints).toHaveLength(13);
    expect(p100.rightEdgePoints).toHaveLength(13);
    expect(p100.sheetPath.startsWith("M ")).toBe(true);
    expect(p100.sheetPath.endsWith("Z")).toBe(true);

    for (let i = 0; i < 13; i++) {
      expect(p100.leftEdgePoints[i].x + p100.rightEdgePoints[i].x).toBeCloseTo(556, 0);
      expect(p100.leftEdgePoints[i].y).toBeCloseTo(p100.rightEdgePoints[i].y, 1);
    }

    const topGap = p100.rightEdgePoints[0].x - p100.leftEdgePoints[0].x;
    const midGap = p100.rightEdgePoints[6].x - p100.leftEdgePoints[6].x;
    expect(midGap).toBeGreaterThan(topGap);
  });

  it("handles small dimensions safely and caches the generated silk weave", () => {
    const small = buildObsidianScrollPaths(50, 80, 1);
    expect(small.leftEdgePoints.length).toBe(13);
    const fillRect = vi.fn();
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue({ fillRect } as unknown as CanvasRenderingContext2D);
    const encodedTile = "data:image/png;base64,dGlsZQ==";
    const toDataURL = vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(encodedTile);
    try {
      expect(getSilkWeaveDataUrl("PION-01", "#1595D0")).toBe(encodedTile);
      expect(getSilkWeaveDataUrl("PION-01", "#1595D0")).toBe(encodedTile);
      expect(fillRect).toHaveBeenCalledTimes(161);
      expect(toDataURL).toHaveBeenCalledExactlyOnceWith("image/png");
    } finally {
      getContext.mockRestore();
      toDataURL.mockRestore();
    }
  });
});
