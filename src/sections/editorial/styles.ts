// Shared styling for the Editorial section. Colours are the handbook tokens
// (p. 6); the card, label and bracket treatment matches the chapter facet pages
// in feature/website-transfer so the section feels part of the same site.

import type { ArticleCategory } from "./types";

export const ROSE = "#C96C8E"; // Dusty Rose: editorial accent
export const BLUE = "#1595D0";

/** What the shared page shell (header badge, title, nav highlight) shows for this section. */
export const EDITORIAL_SHELL_FACET = {
  id: "editorial",
  label: "Editorial & Gazette",
  badge: "IDEAS & STORIES",
  color: "#C96C8E",
};
export const PINK = "#ED247A";

export const CATEGORY_COLOURS: Record<ArticleCategory, string> = {
  Editorial: ROSE,
  Blog: BLUE,
  "Chapter News": PINK,
};

export const displayFont = "font-[family-name:var(--font-editorial-display)]";
export const monoFont = "font-[family-name:var(--font-editorial-mono)]";

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1595D0]";

/** Small uppercase mono label, e.g. "PUBLISHED ARCHIVE". */
export const eyebrow = `${monoFont} text-[10px] font-semibold uppercase tracking-wider`;

/** Card surface shared by article and Gazette cards. */
export const cardSurface =
  "relative overflow-hidden rounded-2xl border border-[#C96C8E]/25 bg-[#0D121D]/90 shadow-lg transition-all duration-300 hover:border-[#C96C8E]/60 hover:shadow-[0_0_20px_rgba(201,108,142,0.18)]";
