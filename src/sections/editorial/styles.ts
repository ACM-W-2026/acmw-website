// Shared styling for the Editorial & Gazette section. Colours are the handbook
// tokens (p. 6). Motion and print textures live in editorial.css.

import type { ArticleCategory } from "./types";

export const ROSE = "#C96C8E"; // Dusty Rose: editorial accent
export const BLUE = "#1595D0";
export const PINK = "#ED247A";

/** What the shared page shell (header badge, title, nav highlight) shows for this section. */
export const EDITORIAL_SHELL_FACET = {
  id: "editorial",
  label: "Editorial & Gazette",
  badge: "IDEAS & STORIES",
  color: ROSE,
};

export const CATEGORY_COLOURS: Record<ArticleCategory, string> = {
  Editorial: ROSE,
  Blog: BLUE,
  "Chapter News": PINK,
};

export const displayFont = "font-[family-name:var(--font-editorial-display)]";
export const monoFont = "font-[family-name:var(--font-editorial-mono)]";

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1595D0]";
