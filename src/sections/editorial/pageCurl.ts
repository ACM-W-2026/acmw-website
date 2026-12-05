// Geometry for turning a book page by its corner.
//
// Everything is worked out in a "frame": the page being turned, with the
// spine along x = 0 and the outer edge at x = w. The corner being pulled
// starts at (w, cy), where cy is 0 (top corner) or h (bottom corner).
// When the corner is pulled to a point P, the paper folds along the line
// halfway between the corner and P (the perpendicular bisector). The part of
// the page beyond that line is lifted and lies mirrored on top of the rest.

export type Pt = { x: number; y: number };
export type Fold = { m: Pt; n: Pt };

const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
const dot = (a: Pt, b: Pt) => a.x * b.x + a.y * b.y;

/**
 * Keep a pulled corner where real paper could reach: the page is bound at the
 * spine, so the corner can't move further than the page width from the spine
 * point on its own edge, or further than the diagonal from the other one.
 */
export function constrainCorner(p: Pt, w: number, h: number, cy: number): Pt {
  const limit = (q: Pt, anchor: Pt, max: number): Pt => {
    const d = Math.hypot(q.x - anchor.x, q.y - anchor.y);
    return d <= max ? q : { x: anchor.x + ((q.x - anchor.x) * max) / d, y: anchor.y + ((q.y - anchor.y) * max) / d };
  };
  const near = limit(p, { x: 0, y: cy }, w);
  return limit(near, { x: 0, y: h - cy }, Math.hypot(w, h));
}

/** Keep the part of a polygon where side(point) >= 0 (Sutherland–Hodgman, one edge). */
function clip(poly: Pt[], side: (p: Pt) => number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const sa = side(a);
    const sb = side(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) {
      const t = sa / (sa - sb);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  return out;
}

/**
 * Split a w×h page into the part that stays flat and the part that is lifted
 * when the corner (w, cy) is pulled to p. `fold` is null while nothing is lifted.
 */
export function curl(w: number, h: number, cy: number, p: Pt): { flat: Pt[]; lifted: Pt[]; fold: Fold | null } {
  const corner = { x: w, y: cy };
  const page = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];
  const d = sub(p, corner);
  const length = Math.hypot(d.x, d.y);
  if (length < 0.5) return { flat: page, lifted: [], fold: null };
  // n points from the corner toward p; the fold line passes through the midpoint m.
  const fold = { m: { x: (p.x + corner.x) / 2, y: (p.y + corner.y) / 2 }, n: { x: d.x / length, y: d.y / length } };
  const side = (q: Pt) => dot(sub(q, fold.m), fold.n);
  return { flat: clip(page, side), lifted: clip(page, (q) => -side(q)), fold };
}

/** Mirror a point across the fold line. */
export function reflect(q: Pt, fold: Fold): Pt {
  const k = 2 * dot(sub(q, fold.m), fold.n);
  return { x: q.x - fold.n.x * k, y: q.y - fold.n.y * k };
}

/** The CSS matrix() for an affine map (with transform-origin 0 0). */
export function affine(map: (p: Pt) => Pt): string {
  const o = map({ x: 0, y: 0 });
  const a = map({ x: 1, y: 0 });
  const b = map({ x: 0, y: 1 });
  return `matrix(${a.x - o.x}, ${a.y - o.y}, ${b.x - o.x}, ${b.y - o.y}, ${o.x}, ${o.y})`;
}

/** A CSS clip-path polygon (an empty shape hides everything). */
export function polygon(points: Pt[]): string {
  if (points.length < 3) return "polygon(0 0, 0 0, 0 0)";
  return `polygon(${points.map((p) => `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`).join(", ")})`;
}
