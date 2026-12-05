"use client";

import { useInsertionEffect } from "react";

/**
 * Puts the article at the top of the window the moment it is inserted.
 *
 * Why: the page would otherwise keep the list's scroll position for a moment,
 * leaving the full-screen cover off screen, and a view transition can't morph
 * the card's photo into a cover that is off screen. Insertion effects run while
 * React swaps the page in (after the browser has captured the old page, before
 * it captures the new one); layout effects would run too late.
 */
export function ScrollToTop() {
  useInsertionEffect(() => {
    // "instant": the site's CSS sets smooth scrolling, which would glide
    // instead of jumping and leave the cover off screen at capture time.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);
  return null;
}
