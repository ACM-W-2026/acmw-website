// Shapes for Editorial & Gazette content.
// Field names follow the handbook's suggested Sanity schema (p. 14) so that
// swapping this data for CMS data later needs as few changes as possible.
// Extra Gazette fields (volume, highlights, tags, featured) come from the
// existing chapter newsletter records and should be requested in the CMS schema.

export type ArticleCategory = "Blog" | "Editorial" | "Chapter News";

export interface CoverImage {
  src: string;
  alt: string;
  /** Photographer credit, shown under the cover on the article page. */
  credit?: string;
  /** Which part of the photo to keep when it is cropped (CSS object-position), e.g. "50% 20%" for a face near the top. */
  position?: string;
}

/**
 * One block of an article body: a paragraph (plain string), a large pull
 * quote, or a photo that sits just wider than the text ("wide") or spans the
 * whole screen ("full").
 */
export type ArticleBlock =
  | string
  | { type: "quote"; text: string; attribution?: string }
  | { type: "image"; image: CoverImage; caption?: string; size?: "wide" | "full" };

export interface Article {
  title: string;
  /** One-line summary shown under the headline. */
  standfirst?: string;
  slug: string;
  author: string;
  category: ArticleCategory;
  /** ISO date, e.g. "2026-11-20" */
  publishDate: string;
  /** Optional until real photos exist; a styled placeholder is shown instead. */
  cover?: CoverImage;
  /** Paragraphs, pull quotes and photos in reading order (Sanity rich text later). */
  body: ArticleBlock[];
  tags: string[];
  /** True for placeholder content, so it is always labelled on the page. */
  isSample?: boolean;
}

export interface GazetteIssue {
  issueTitle: string;
  volume: string;
  /** 1–12 */
  month: number;
  year: number;
  summary: string;
  /** Opportunities and stories featured inside the issue. */
  highlights: string[];
  tags: string[];
  featured?: boolean;
  cover?: CoverImage;
  /** Each page of the issue as an image, in order, for the flip-book reader. */
  pages?: string[];
  /** Link to the uploaded PDF. */
  pdfUrl: string;
}
