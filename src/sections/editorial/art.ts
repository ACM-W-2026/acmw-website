// Helpers for the generated cover art.

/**
 * A small seeded random-number generator. The same seed always gives the same
 * numbers, so each article's cover looks the same on the server and in the
 * browser (no hydration mismatch) and never changes between visits.
 */
export function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** 3 -> "03" */
export function pad2(n: number) {
  return String(n).padStart(2, "0");
}

/** "Vol 5.0" -> 5 */
export function volumeNumber(volume: string) {
  const match = volume.match(/\d+/);
  return match ? Number(match[0]) : 0;
}

/** The shared name that lets a gallery card's photo grow into the article page cover. */
export const coverTransitionName = (slug: string) => `story-cover-${slug}`;
/**
 * A ragged clip-path outline, like paper torn out of a newspaper. Seeded, so
 * each clipping keeps the same tear on the server and in the browser.
 */
export function tornEdge(seed: string): string {
  const rand = seeded(seed);
  const pts: string[] = [];
  const edge = (count: number, at: (t: number, jag: number) => [number, number], depth: number) => {
    for (let i = 0; i < count; i++) {
      const [x, y] = at(i / count, 0.3 + rand() * depth);
      pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
    }
  };
  edge(26, (t, j) => [t * 100, j], 2.4); // top: torn
  edge(12, (t, j) => [100 - j * 0.5, t * 100], 1.4); // right: cut, slightly uneven
  edge(26, (t, j) => [100 - t * 100, 100 - j], 2.8); // bottom: torn
  edge(12, (t, j) => [j * 0.5, 100 - t * 100], 1.4); // left
  return `polygon(${pts.join(", ")})`;
}

/**
 * Like tornEdge, but the tear depth is in pixels, for tall clippings whose
 * height depends on their text (a percentage tear would grow with the height).
 */
export function tornEdgePx(seed: string): string {
  const rand = seeded(`${seed}-px`);
  const pts: string[] = [];
  const across = 64;
  const down = 40;
  for (let i = 0; i <= across; i++) pts.push(`${((i / across) * 100).toFixed(2)}% ${(1 + rand() * 9).toFixed(1)}px`);
  for (let i = 1; i < down; i++) pts.push(`calc(100% - ${(rand() * 3).toFixed(1)}px) ${((i / down) * 100).toFixed(2)}%`);
  for (let i = across; i >= 0; i--) pts.push(`${((i / across) * 100).toFixed(2)}% calc(100% - ${(1 + rand() * 11).toFixed(1)}px)`);
  for (let i = down - 1; i > 0; i--) pts.push(`${(rand() * 3).toFixed(1)}px ${((i / down) * 100).toFixed(2)}%`);
  return `polygon(${pts.join(", ")})`;
}
