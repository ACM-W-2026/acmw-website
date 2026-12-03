---
trigger: always_on
description: "Core engineering, architecture preservation, single master ScrollTrigger, Obsidian Loom design-system, and verification standards for SSN ACM-W."
---

# ACM-W Development Standards & Engineering Guidelines

These rules are persistent and apply to all development within the `ACM-W-2026/acmw-website` repository.

## 1. Reuse-First Development
- **Hierarchy of Implementation**:
  1. Existing project component, utility, or data model.
  2. Installed dependencies already in `package.json` (`gsap`, `@gsap/react`, `lucide-react`, `tailwind-merge`).
  3. Native web/platform APIs (`matchMedia`, `ResizeObserver`, CSS transforms).
  4. New code only when strictly necessary.
- Never add external libraries or runtime npm packages without explicit review.
- Do not duplicate existing utilities or create competing helper layers.

## 2. Architecture & Boundary Preservation
- Maintain the Next.js 16 App Router architecture and client/server boundaries:
  - Keep page entry points clean and declarative (`src/app/page.tsx`, `src/app/[slug]/page.tsx`).
  - Keep interactive client-side logic encapsulated in `"use client"` components under `src/components/`.
  - Maintain the clean separation between Timeline (`src/components/timeline/`), Terminal Fork (`src/components/fork/`), Living Mosaic (`src/components/mosaic/`), and Facets (`src/components/pages/`).
- Preserve data governance in `src/data/historicalMilestones.ts` and `docs/ACMW_CONTENT_LEDGER.md`. Never hardcode unverified claims or bypass asset clearance gates.

## 3. One Authoritative Master ScrollTrigger
- The document scroll is the single source of truth for the narrative journey.
- **Single Controller**: GSAP ScrollTrigger attached to `#thread-timeline` (or the root page container) is the authoritative timeline controller.
- All timeline stages (darkness opening, spark progression, milestone encounters, bilateral exhibit framing, and terminal fork handoff) must be driven from this unified narrative progress.

## 4. No Duplicate Scrolling or Animation Controllers
- Absolutely **NO competing scroll managers, custom scrollbar emulators, or wheel hijackers**.
- Do not attach independent `window.addEventListener('scroll')` handlers that manipulate layout geometry independently of the GSAP narrative timeline.
- Micro-interactions (hover, focus, subtle tilt) should be handled cleanly with CSS transitions or lightweight, isolated component-level GSAP/quickTo tweens.

## 5. Design-System Consistency (Obsidian Loom)
- Strictly adhere to `DESIGN.md` and the **Obsidian Loom** visual language.
- Palette restraint: Void black (`#04070C`), Graphite Midnight (`#0B131C`), ACM-W Blue (`#1595D0`), Ocean Teal (`#278F9B`), Warm Gold (`#FFD700`, `#F59E0B`), and restrained ACM-W Pink (`#ED247A`).
- **Forbidden**:
  - No purple, violet, or cyan neon glow trends.
  - No generic rounded card stacks or white glassmorphism cards.
  - No decorative AI-slop particles or random geometry.
  - No reconverging timeline paths.

## 6. Reduced-Motion & Accessibility Requirements
- Full compliance with `prefers-reduced-motion: reduce`:
  - When reduced motion is preferred, disable all scroll-scrubbed stroke-drawing, card sliding, and codex rolling. All content must render immediately visible and fully open.
  - Ensure zero hydration mismatches by initializing motion preference to `false` during SSR and synchronizing via `matchMedia` in `useEffect`.
- Semantic HTML and ARIA labels:
  - All interactive elements must have accessible names, keyboard focus rings, and valid contrast ratios (WCAG AA/AAA).
  - Include accessible skip navigation links (`Skip to Fork`, `Living Mosaic`).

## 7. Responsive Performance & Frame Budget
- **60fps Target**: Animate only GPU-composited properties (`transform`, `opacity`, `clip-path`).
- Avoid layout thrashing: Never read layout properties (`offsetHeight`, `getBoundingClientRect`) in per-frame scroll loops; cache metrics via `TimelinePathMetrics` or `ResizeObserver`.
- Safe Presentation Zones: Keep cards and pioneer cutouts centered within the viewport presentation band (18% to 82% height) with zero top clipping under the navbar.
- Clean Hydration: Initial component state must use deterministic baselines on both server and client to prevent React hydration errors.

## 8. Verification Before Claiming Completion
Before proposing, committing, or reporting completion on any change:
1. `npx tsc --noEmit` — Zero TypeScript compilation errors.
2. `npm run lint` — Zero ESLint errors.
3. `npm run test:unit` — All unit test suites pass.
4. `npm run test:gated` — Asset-clearance gate verifies zero unauthorized files.
5. `npm run test:e2e` — Playwright end-to-end smoke tests pass cleanly.
6. `npm run build` — Next.js production build succeeds with zero errors.
7. Multi-viewport verification: Confirm zero console errors or hydration warnings across mobile, tablet, and desktop viewports.
