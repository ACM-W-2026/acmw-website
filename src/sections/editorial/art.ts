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