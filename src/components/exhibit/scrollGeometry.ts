/**
 * Parametric Obsidian Scroll geometry, cached silk-and-fold surface baker,
 * Celestial Jacquard embroidery path generators, and bounded particle helpers.
 * Zero external 3D dependencies.
 */

export interface ScrollPoint {
  x: number;
  y: number;
}

export interface ScrollGeometryResult {
  sheetPath: string;
  leftRimPath: string;
  rightRimPath: string;
  leftVinePath: string;
  rightVinePath: string;
  leftTendrilPath: string;
  rightTendrilPath: string;
  leftLatticePath: string;
  rightLatticePath: string;
  leftEdgePoints: ScrollPoint[];
  rightEdgePoints: ScrollPoint[];
  spanWidth: number;
  spanHeight: number;
}

const GRID_ROWS = 13; // v in [0, 1]

/**
 * Computes a parametric scroll silhouette whose width, height, and waist bow
 * evolve continuously with `morphProgress` in [0, 1].
 * Keeps the central 68% optically stable for archival typography legibility.
 */
export function buildObsidianScrollPaths(
  width: number,
  height: number,
  morphProgress = 1,
  waistBowPx = 16,
  rollerLipPx = 14
): ScrollGeometryResult {
  const w = Math.max(120, width);
  const h = Math.max(160, height);
  const p = Math.max(0, Math.min(1, morphProgress));
  const easeP = p * p * (3 - 2 * p);
  const spanWidth = Math.max(8, w * (0.04 + 0.96 * easeP));
  const spanHeight = Math.max(120, h * (0.42 + 0.58 * easeP));

  const cx = w / 2;
  const cy = h / 2;
  const halfSpanW = spanWidth / 2;
  const topY = cy - spanHeight / 2;
  const focal = 1100;
  const bowZ = 20 * easeP;
  const activeBow = waistBowPx * easeP;
  const activeLip = rollerLipPx * (0.4 + 0.6 * easeP);

  const leftEdgePoints: ScrollPoint[] = [];
  const rightEdgePoints: ScrollPoint[] = [];

  for (let r = 0; r < GRID_ROWS; r++) {
    const v = r / (GRID_ROWS - 1);
    const sinV = Math.sin(Math.PI * v);
    const yBase = topY + v * spanHeight;
    const waistInset = activeBow * (1 - sinV);
    const endCurl =
      v < 0.14
        ? Math.cos((v / 0.14) * (Math.PI / 2)) * 22 * easeP
        : v > 0.86
          ? Math.cos(((1 - v) / 0.14) * (Math.PI / 2)) * 22 * easeP
          : 0;

    for (const u of [-1, 1]) {
      const z = bowZ * (1 - u * u) * sinV - endCurl;
      const persp = focal / (focal - z);
      const xRaw = u * Math.max(2, halfSpanW - waistInset);
      const xProj = cx + xRaw * persp;
      const yProj = cy + (yBase - cy) * persp;
      const pt = {
        x: Math.round(xProj * 10) / 10,
        y: Math.round(yProj * 10) / 10,
      };
      if (u < 0) leftEdgePoints.push(pt);
      else rightEdgePoints.push(pt);
    }
  }

  const firstL = leftEdgePoints[0];
  const firstR = rightEdgePoints[0];
  const lastL = leftEdgePoints[leftEdgePoints.length - 1];
  const lastR = rightEdgePoints[rightEdgePoints.length - 1];
  const topArcCtrlY = Math.round((firstL.y + activeLip * 0.55) * 10) / 10;
  const botArcCtrlY = Math.round((lastL.y - activeLip * 0.55) * 10) / 10;

  const leftSegments = leftEdgePoints
    .slice(1)
    .map((pt) => `L ${pt.x} ${pt.y}`)
    .join(" ");
  const rightSegmentsDesc = [...rightEdgePoints]
    .reverse()
    .slice(1)
    .map((pt) => `L ${pt.x} ${pt.y}`)
    .join(" ");

  const sheetPath = [
    `M ${firstL.x} ${firstL.y}`,
    `Q ${cx} ${topArcCtrlY} ${firstR.x} ${firstR.y}`,
    rightEdgePoints.slice(1).map((pt) => `L ${pt.x} ${pt.y}`).join(" "),
    `Q ${cx} ${botArcCtrlY} ${lastL.x} ${lastL.y}`,
    [...leftEdgePoints]
      .reverse()
      .slice(1)
      .map((pt) => `L ${pt.x} ${pt.y}`)
      .join(" "),
    "Z",
  ].join(" ");

  // Smooth cubic-style botanical vine stems + intertwined tendril + Jacquard geometric stitch cord
  const buildSmoothCurve = (pts: ScrollPoint[], dir: 1 | -1, baseOffset: number, amp: number, phase: number) => {
    const inner = pts.slice(1, -1);
    if (inner.length < 2) return "";
    const mapped = inner.map((pt, idx) => ({
      x: Math.round((pt.x + dir * (baseOffset + Math.sin(idx * 1.15 + phase) * amp)) * 10) / 10,
      y: pt.y,
    }));
    let d = `M ${mapped[0].x} ${mapped[0].y}`;
    for (let i = 0; i < mapped.length - 1; i++) {
      const mx = Math.round(((mapped[i].x + mapped[i + 1].x) / 2) * 10) / 10;
      const my = Math.round(((mapped[i].y + mapped[i + 1].y) / 2) * 10) / 10;
      d += ` Q ${mapped[i].x} ${mapped[i].y} ${mx} ${my}`;
    }
    const last = mapped[mapped.length - 1];
    d += ` L ${last.x} ${last.y}`;
    return d;
  };

  const buildLattice = (pts: ScrollPoint[], dir: 1 | -1) =>
    pts
      .slice(1, -1)
      .map((pt, idx) => {
        const zig = idx % 2 === 0 ? 7 : 12;
        return `${idx === 0 ? "M" : "L"} ${Math.round((pt.x + dir * zig) * 10) / 10} ${pt.y}`;
      })
      .join(" ");

  return {
    sheetPath,
    leftRimPath: `M ${firstL.x} ${firstL.y} ${leftSegments}`,
    rightRimPath: `M ${lastR.x} ${lastR.y} ${rightSegmentsDesc}`,
    leftVinePath: buildSmoothCurve(leftEdgePoints, 1, 24, 5.5, 0),
    rightVinePath: buildSmoothCurve(rightEdgePoints, -1, 24, 5.5, 0),
    leftTendrilPath: buildSmoothCurve(leftEdgePoints, 1, 22, 6.5, 1.8),
    rightTendrilPath: buildSmoothCurve(rightEdgePoints, -1, 22, 6.5, 1.8),
    leftLatticePath: buildLattice(leftEdgePoints, 1),
    rightLatticePath: buildLattice(rightEdgePoints, -1),
    leftEdgePoints,
    rightEdgePoints,
    spanWidth,
    spanHeight,
  };
}

function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const silkCache = new Map<string, string>();
const surfaceCanvasCache = new Map<string, HTMLCanvasElement>();
const MAX_CACHE = 8;

/**
 * Bakes a tileable 128x128 deep obsidian-blue/black woven silk texture once per
 * (themeId, accentHex) for roller barrels and repeating fabric grain.
 */
export function getSilkWeaveDataUrl(themeId: string, accentHex: string): string {
  if (typeof document === "undefined") return "";
  const key = `jacquard-v3:${themeId}:${accentHex}`;
  const hit = silkCache.get(key);
  if (hit !== undefined) return hit;

  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  let seed = 20261110;
  for (let i = 0; i < key.length; i++) {
    seed = (seed * 31 + key.charCodeAt(i)) | 0;
  }
  const rnd = mulberry32(seed);

  ctx.fillStyle = "rgba(4, 9, 18, 0.30)";
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const a = 0.02 + rnd() * 0.026;
    ctx.fillStyle = y % 4 === 0 ? `rgba(176, 208, 238, ${a.toFixed(3)})` : `rgba(2, 4, 9, ${(a * 2.1).toFixed(3)})`;
    ctx.fillRect(0, y, size, 1);
  }
  for (let x = 0; x < size; x += 2) {
    const a = 0.016 + rnd() * 0.022;
    ctx.fillStyle = x % 4 === 0 ? `rgba(110, 168, 214, ${a.toFixed(3)})` : `rgba(2, 4, 9, ${(a * 1.9).toFixed(3)})`;
    ctx.fillRect(x, 0, 1, size);
  }
  ctx.fillStyle = "rgba(212, 163, 90, 0.025)";
  for (let i = 0; i < size; i += 8) {
    ctx.fillRect(i, i, 1, 1);
    ctx.fillRect((i + 64) % size, (size - i) % size, 1, 1);
  }

  const url = canvas.toDataURL("image/png");
  if (silkCache.size >= MAX_CACHE) {
    const oldest = silkCache.keys().next().value;
    if (oldest !== undefined) silkCache.delete(oldest);
  }
  silkCache.set(key, url);
  return url;
}

const SCROLL_THEME_ACCENTS: Record<string, { primary: string; secondary: string }> = {
  "PION-01": { primary: "rgba(56, 189, 248, 0.13)", secondary: "rgba(212, 163, 90, 0.11)" },
  "PION-04": { primary: "rgba(56, 189, 248, 0.13)", secondary: "rgba(21, 149, 208, 0.10)" },
  "PION-05": { primary: "rgba(94, 234, 212, 0.12)", secondary: "rgba(39, 143, 155, 0.10)" },
  "PION-06": { primary: "rgba(244, 114, 182, 0.13)", secondary: "rgba(212, 163, 90, 0.10)" },
};

/**
 * Bakes a full-sheet Canvas 2D dark navy-black silk surface with rich diagonal twill grain,
 * directional cloth folds, roller-attachment pleats, subtle pioneer & champagne-gold sheen,
 * and calm center reading plane. Cached per quantized (w, h, themeId).
 */
export function getJacquardSilkSurfaceCanvas(
  width: number,
  height: number,
  themeId: string
): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const w = Math.max(240, Math.round(width / 16) * 16);
  const h = Math.max(260, Math.round(height / 16) * 16);
  const key = `surface-v3:${themeId}:${w}x${h}`;
  const hit = surfaceCanvasCache.get(key);
  if (hit !== undefined) return hit;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const themeAccent = SCROLL_THEME_ACCENTS[themeId] ?? SCROLL_THEME_ACCENTS["PION-01"];

  // Deep obsidian silk base with diagonal satin catchlight
  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, "#040812");
  baseGrad.addColorStop(0.32, "#07101E");
  baseGrad.addColorStop(0.55, "#0B1628");
  baseGrad.addColorStop(0.8, "#07101D");
  baseGrad.addColorStop(1, "#040812");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Diagonal damask silk twill weave (subtle luminous luster without noisy texture)
  ctx.strokeStyle = "rgba(186, 224, 255, 0.022)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let d = -h; d < w + h; d += 9) {
    ctx.moveTo(d, 0);
    ctx.lineTo(d - h * 0.45, h);
  }
  ctx.stroke();

  // Warm champagne-gold & obsidian warp cross-hatch glints along outer drape zone
  ctx.fillStyle = "rgba(212, 163, 90, 0.024)";
  for (let x = 6; x < w; x += 6) {
    if (x > w * 0.22 && x < w * 0.78) continue;
    ctx.fillRect(x, 0, 1, h);
  }

  // Sculpted lateral drape folds (calm reading core, gleaming edge pleats)
  const foldGrad = ctx.createLinearGradient(0, 0, w, 0);
  foldGrad.addColorStop(0, "rgba(1, 3, 8, 0.80)");
  foldGrad.addColorStop(0.055, themeAccent.primary);
  foldGrad.addColorStop(0.105, "rgba(2, 5, 12, 0.44)");
  foldGrad.addColorStop(0.15, themeAccent.secondary);
  foldGrad.addColorStop(0.21, "rgba(186, 224, 255, 0.028)");
  foldGrad.addColorStop(0.28, "rgba(0, 0, 0, 0)");
  foldGrad.addColorStop(0.72, "rgba(0, 0, 0, 0)");
  foldGrad.addColorStop(0.79, "rgba(186, 224, 255, 0.028)");
  foldGrad.addColorStop(0.85, themeAccent.secondary);
  foldGrad.addColorStop(0.895, "rgba(2, 5, 12, 0.44)");
  foldGrad.addColorStop(0.945, themeAccent.primary);
  foldGrad.addColorStop(1, "rgba(1, 3, 8, 0.80)");
  ctx.fillStyle = foldGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal silk gathers near upper & lower roller tension zones
  const gatherGrad = ctx.createLinearGradient(0, 0, 0, h);
  gatherGrad.addColorStop(0, "rgba(253, 230, 138, 0.06)");
  gatherGrad.addColorStop(0.06, "rgba(1, 3, 8, 0.28)");
  gatherGrad.addColorStop(0.14, "rgba(0, 0, 0, 0)");
  gatherGrad.addColorStop(0.86, "rgba(0, 0, 0, 0)");
  gatherGrad.addColorStop(0.94, "rgba(1, 3, 8, 0.28)");
  gatherGrad.addColorStop(1, "rgba(253, 230, 138, 0.05)");
  ctx.fillStyle = gatherGrad;
  ctx.fillRect(0, 0, w, h);

  if (surfaceCanvasCache.size >= MAX_CACHE) {
    const oldest = surfaceCanvasCache.keys().next().value;
    if (oldest !== undefined) surfaceCanvasCache.delete(oldest);
  }
  surfaceCanvasCache.set(key, canvas);
  return canvas;
}

export function getJacquardSilkSurfaceDataUrl(width: number, height: number, themeId: string): string {
  // Reuse lightweight 128x128 tileable woven-silk texture for CSS background instead of 556x520 PNG encode
  void width;
  void height;
  return getSilkWeaveDataUrl(themeId, "#1595D0");
}

export function createParticleSprite(rgb: { r: number; g: number; b: number }): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 24;
  c.height = 24;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const g = ctx.createRadialGradient(12, 12, 0.5, 12, 12, 12);
  g.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  g.addColorStop(0.35, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.75)`);
  g.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 24, 24);
  return c;
}
