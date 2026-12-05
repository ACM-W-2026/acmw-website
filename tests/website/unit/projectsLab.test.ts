import { describe, expect, it } from "vitest";
import { journeySegment, LAB_PROJECTS } from "../../../src/sections/projects/labData";

describe("project lab journey", () => {
  it("clamps travel and lands precisely at each reading stop", () => {
    expect(journeySegment(-2, 4)).toEqual({ from: 0, to: 1, blend: 0 });
    expect(journeySegment(0.2, 4).blend).toBe(0);
    expect(journeySegment(1, 4)).toEqual({ from: 1, to: 2, blend: 0 });
    expect(journeySegment(3, 4)).toEqual({ from: 2, to: 3, blend: 1 });
    expect(journeySegment(100, 4)).toEqual(journeySegment(3, 4));
    let previous = 0;
    for (let p = 0; p < 3; p += 0.01) {
      const step = journeySegment(p, 4);
      const position = step.from + step.blend;
      expect(position).toBeGreaterThanOrEqual(previous);
      previous = position;
    }
  });
  it("keeps distinct shareable project slugs and specific HTTPS sources", () => {
    expect(new Set(LAB_PROJECTS.map(p => p.slug)).size).toBe(LAB_PROJECTS.length);
    for (const p of LAB_PROJECTS) if (p.repository) expect(new URL(p.repository).protocol).toBe("https:");
  });
});
