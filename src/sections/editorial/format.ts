import type { ArticleBlock } from "./types";

// UTC keeps the printed date identical on the server and in the browser.

export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatMonthYear(month: number, year: number): string {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Just the paragraphs of an article body (no pull quotes or photos). */
export function paragraphsOf(body: ArticleBlock[]): string[] {
  return body.filter((block): block is string => typeof block === "string");
}

/** Rough reading time at ~200 words per minute (at least 1 minute). */
export function readingMinutes(body: ArticleBlock[]): number {
  const words = paragraphsOf(body).join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
