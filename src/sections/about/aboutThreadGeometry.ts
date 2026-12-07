// Coordinates in the About thread's 1440 by 2965 design space.
export type Point = [x: number, y: number, spreadX?: number, spreadY?: number];

export const heroStart: Point = [1400, 94, 9, 18];
export const heroCurves: [Point, Point, Point][] = [
  [[1330, 233, 0, 195], [1240, 325, 8, -161], [1100, 229, 0, -58]],
  [[992, 148, -6, 32], [943, 329, 9, 85], [842, 376, 0, 18]],
];
