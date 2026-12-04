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

/**
 * A ragged clip-path outline, like paper torn out of a newspaper. Seeded, so
 * each clipping keeps the same tear on the server and in the browser. The tear
 * depth is in pixels, so it stays the same however tall the clipping is.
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
