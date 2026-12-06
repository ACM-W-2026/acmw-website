# One-Shot Implementation Plan: Obsidian Loom Experience Improvements

**Branch:** `feature/website-transfer` (`a6816ae`)
**Status:** Ready for One-Shot Execution (Pending "Proceed" Approval)

---

## 1. Docs Referred

- [`DESIGN.md`](../../DESIGN.md) — Obsidian Loom palette restraint, Void `#04070C`, `18%–82%` safe band, `64px` navbar clearance.
- [`PRODUCT.md`](../../PRODUCT.md) — Chapter mission, dual Narrative Timeline + Living Mosaic portal identity, strict `PION-07` & officer quarantine.
- [`README.md`](../../README.md) — `npm` canonical workflow, `./start.sh`, `.agents/` scope.
- [`docs/PROJECT_STATE_AND_HANDOFF.md`](../PROJECT_STATE_AND_HANDOFF.md) — Phase 2A baseline architecture & scroll contracts.
- [`docs/OBSIDIAN_LOOM_INTEGRATION_RUNBOOK.md`](../OBSIDIAN_LOOM_INTEGRATION_RUNBOOK.md) — `historyProgressRef`, `ObsidianExhibit` integration, mobile/desktop contracts.
- [`docs/governance/ACMW_CONTENT_LEDGER.md`](../governance/ACMW_CONTENT_LEDGER.md) — Asset clearance allowlist (`public/` frozen & SHA-256 tested).
- [`docs/performance/PHASE_2A_BENCHMARK_REPORT.md`](../performance/PHASE_2A_BENCHMARK_REPORT.md) & [`docs/performance/phase-2a-results.json`](../performance/phase-2a-results.json) — Historical Redmi 13 5G & Desktop GPU baselines.

## 2. Rules, Skills & Tooling Applied

- **Repository Rules:**
  - [`.agents/rules/acmw-development-standards.md`](../../.agents/rules/acmw-development-standards.md): Reuse-first (`gsap@3.15.1`, Canvas 2D, no new runtime npm packages); **One Authoritative Master ScrollTrigger** (`TimelinePage.tsx`); no competing wheel/scroll hijackers; Obsidian Loom palette (no unmotivated neon); full `prefers-reduced-motion`; **Keep accessible `Skip to Fork →` and `Living Mosaic →` navigation controls**; GPU-composited properties only; full 7-gate verification.
  - [`.agents/rules/ponytail.md`](../../.agents/rules/ponytail.md): Smallest complete diff, no over-engineering or dead abstractions, leave tests for new branches/logic.
- **Skills:** `.agents/skills/animation-performance/SKILL.md` (no per-frame React state, no per-frame gradients/`shadowBlur`, `transform`/`opacity`), `.agents/skills/choreograph/SKILL.md` (4-beat non-uniform wave, interruptible transitions), `.agents/skills/review-animations/SKILL.md`, `modern-web-guidance` (scroll/pointer/reduced-motion platform best practices).
- **Tooling / MCPs:** Vitest (`test:unit`, `test:gated`), Playwright (`test:e2e`), `./start.sh --check-only` (npm), and `scripts/performance/benchmark_stage.mjs` (headed desktop GPU + Chrome Tracing). *Note:* `playwright` MCP is available if ad-hoc interactive visual debugging is needed, while repeatable verification runs through `npm run test:e2e` and `benchmark_stage.mjs`.

---

## 3. Baseline Benchmark Findings (`1440×900`, AMD Radeon Renoir GPU)

Captured with `SKIP_REDMI=1 node scripts/performance/benchmark_stage.mjs` (`benchmark-results/local/perf_phase2b_base1.json` & `perf_phase2b_base2.json`):
- **Idle JS `rAF`:** `60.0 fps` (`16.67 ms` mean, `0` long tasks).
- **Scroll JS `rAF`:** `30.6 fps` (`32.71 ms` mean, `p95: 33.4 ms`) and `35.4 fps` (`28.22 ms` mean, `p95: 33.5 ms`), `5.6% >34ms`, `0` scroll long tasks, `8.6–9.6 MB` JS heap, `ProxyMain::BeginMainFrame`: `983.8–1097.1 ms` (`96–97` calls).
- **Historical Mobile Hardware Reference (Redmi 13 5G, Phase 2A):** `59.9 fps` idle `rAF`, `47.9–54.9 fps` touch-scroll `rAF`, `24.34–27.65%` `allSurfaceFrameTimeline` missed deadlines (`120Hz` panel). Physical phone re-test is currently unavailable; mobile checks use desktop Chromium emulation alongside Phase 2A hardware baselines.

---

## 4. Exact Scope & Technical Design (One-Shot)

### Change 1 — Multicolour ACM-W Emblem Convergence (`src/components/timeline/LivingHelixOverlay.tsx`)
- Replace `OriginMote.isGold` (`#FFD700` / `#1595D0` 50/50 split) with precomputed `{ r, g, b, bucket, targetX, targetY }` mapping all `90` convergence particles to the canonical SSN ACM-W emblem palette & vector geometry:
  - `#ED247A` ACM-W Pink (`~36%`) & `#C96C8E` rose highlight -> lower diamond ribs (`(-31,4)→(-11,24)→(-4,16)→(4,24)→(31,4)`) + inner crossed W arms.
  - `#1595D0` / `#38BDF8` ACM-W Blue & Sky (`~32%`) -> upper chevron (`(-31,-4)→(0,-35)→(31,-4)`) + bottom apex (`(±9,27)→(0,38)`).
  - `#278F9B` Ocean Teal (`~12%`) -> transitional harmonic ring.
  - `#F5F8FA` / `#FFD700` Soft Pearl & Warm Gold (`~20%`) -> `"SSN ACM-W"` wordmark & ignition singularity.
- Blend particle positions from spiral orbit into their matching scaled `(originScreenX + targetX * emblemScale, emblemDrawY + targetY * emblemScale)` across `progress: 0.002 → 0.032` before cross-fading into `emblemBaseSprite` (`0.028 → 0.043`).
- Group draws into 5 static palette buckets (zero per-frame `rgba(...)` template string churn) and enrich `makeCoreSprite()` / `makeHaloSprite()` with balanced `#ED247A` pink harmonic glow alongside `#1595D0`/`#38BDF8`.

### Change 2 — Interactive Fluid & Micro-Dust Atmosphere (`src/components/atmosphere/LivingFluidAtmosphere.tsx`)
- Keep `<div className="fixed inset-0 pointer-events-none z-0">` untouched so it never blocks UI clicks/scroll; listen passively on `window` (`pointermove`, `pointerdown`).
- Track damped `smoothPtr` (`lerp` inside `loop`) with a `1.8s` stillness fade (`pointerGlowAlpha`), rendering **one** cached `128×128` `"pointer"` glow sprite (`glowSpriteCache`, max `globalAlpha <= 0.11` to obey Obsidian Loom void restraint).
- **Micro-dust interactivity:** Within `160px * SCALE` of `smoothPtr`, impart gentle tangential swirl + radial repulsion and boost `CelestialMote` luminance (`+0.26 * falloff`) with subtle `#38BDF8`/`#ED247A` shimmer.
- **Click/tap ripples & pooled bursts:** On `pointerdown` (`e.button <= 0`, skipping clicks inside `button, a, [role="button"], input, [data-testid^="fork-branch-"]`), push into a pre-allocated fixed ring buffer (`MAX_RIPPLES = 5`, `{ active, x, y, radius, maxRadius, age, maxAge, r, g, b }`), impart outward velocity + `burstFlash` to intersecting `AirPocket`s, repel nearby motes, and emit `8` radial `FluidFleck`s from the bounded pool (`maxFlecks = 44`). Replace hardcoded `anchorP = 0.12` (line 874) with continuous progress tracking along the thread.
- Under `prefersReducedMotion`, keep pockets & motes static with zero pointer aura or ripples.

### Change 3 — Six Sticky Pioneer Introductions (`src/state/journeyScroll.ts`, `src/components/timeline/ThreadTimeline.tsx`, `src/components/exhibit/ObsidianExhibit.tsx`, `src/components/pages/TimelinePage.tsx`)
- **Single Master `ScrollTrigger` Only:** Retain `id: "acmw-master-journey"` in `TimelinePage.tsx`; do not add per-pioneer ScrollTriggers or wheel hijackers.
- **Labelled 8-Chapter Plan (`journeyScroll.ts`):** Define `JourneyChapterStop[]` (`"opening"`, `"PION-01"`..`"PION-06"`, `"fork"`) returned from `buildJourneyChapterPlan` (keeping `buildCameraDwellMap` API compatible), expanding stage height (`TIMELINE_STAGE_HEIGHT: 21600 → 26400`, `RESPONSIVE_TIMELINE_STAGE_HEIGHT: 16800 → 19600`) and per-pioneer dwell (`stationDwellFraction: 0.072` desktop / `0.062` responsive).
- **Four Distinct Deterministic Beats per Pioneer (`ThreadTimeline.tsx` `syncMilestoneExhibit` + `ObsidianExhibit.tsx`):**
  1. **Arrival (`0.00–0.22`):** Spark hits `station-anchor-${id}` (`1 → 1.25 → 1`), right/left connectors trace outward, pioneer halo/portrait enter.
  2. **Formation (`0.22–0.44`):** `ObsidianExhibit.setProgress(0 → 1)` monotonically unlatches & opens the architectural monument while `inner-connector-${id}` erases smoothly (`0.04 → 0.24`).
  3. **Focused Viewing (`0.44–0.80`):** Camera glides through `stationDriftPx` calm focus band with exhibit held open (`progress = 1.000`, `data-exhibit-state="open"`), zero premature collapse.
  4. **Transition (`0.80–1.00`):** Smooth reversible exit (`1.0 → 0.0`) transferring spark downward to next pioneer (or Fork after `PION-06`).
- **Anti-Skip Guardrail Without Trapping:** Attach `snap` (`snapTo`, `delay: 0.14`, `duration: { min: 0.22, max: 0.48 }`, `ease: "power2.out"`, `onInterrupt`) on `acmw-master-journey`:
  - Bypass `snap` (`return value`) inside `#terminal-fork` (`scrollY >= ranges.forkStart - 40`), when `isProgrammaticSkipRef.current` is active (`Skip to Fork →`), and on single-tick instant teleports (`|deltaY| > Math.max(520, vh * 0.7)` without multi-event wheel bursts) so Playwright `window.scrollTo(..., "instant")`, keyboard End/Home, and scrollbar thumb drags never rebound.
  - On continuous high-velocity wheel/touch flicks that overshoot `+1` chapter past `gestureOriginChapter`, `snapTo` clamps its settle target to **`gestureOriginChapter + 1`** (or `-1` upward), preventing accidental skipping of multiple pioneers while remaining 100% interruptible. Remove the `delta > 2400 ? 0.12` speed-up distortion in `TimelinePage.tsx:305`.

### Change 4 — Direct `Skip to Fork →` & `Living Mosaic →` Controls (`TimelinePage.tsx`, `ThreadTimeline.tsx`)
- Preserve the two accessible direct controls (**`Skip to Fork →`** jumping directly to `#terminal-fork` `ranges.forkStart` and **`Living Mosaic →`** navigating directly to `/home` via `navigateWithThreadTransition`), keeping full alignment with `.agents/rules/acmw-development-standards.md` line 82.
- Promote them to a top-level fixed landmark in `TimelinePage.tsx` (`top-4 right-4 z-40`, `min-h-[44px]`, above `EXHIBITION_SAFE_TOP_PX = 72px`, hiding `Skip to Fork →` once already inside `TerminalFork` (`forkProgress > 0.02`) while keeping `Living Mosaic →` accessible).
- Set `isProgrammaticSkipRef.current = true` inside `handleSkipToFork` (cleared when reaching `ranges.forkStart` within `24px`, after `900ms`, or on user interrupt) so `ScrollTrigger.snap` never pulls a direct Skip jump back into a pioneer dwell band.

---

## 5. Implementation Sequence

1. **`src/state/journeyScroll.ts` + `tests/website/unit/journeyScroll.test.ts`:** Add `JourneyChapterStop`, `buildJourneyChapterPlan`, `resolveChapterIndexAtProgress`, and unit tests for chapter bounds & single-step clamp helpers.
2. **`src/components/timeline/LivingHelixOverlay.tsx`:** Multicolour ACM-W convergence particles + 5-bucket draw + dual-tone core/halo sprites.
3. **`src/components/atmosphere/LivingFluidAtmosphere.tsx`:** Pointer glow sprite, micro-dust swirl/illumination, `pointerdown` ripple ring buffer & fleck bursts, continuous spark Y tracking.
4. **`src/components/exhibit/ObsidianExhibit.tsx` + `src/components/timeline/ThreadTimeline.tsx` + `src/components/pages/TimelinePage.tsx`:** Wire 4-beat chapter progress, single master `ScrollTrigger` `snap` + anti-skip guardrail, top-level direct `Skip to Fork →` + `Living Mosaic →` with snap bypass.
5. **Tests & Verification:** Extend `tests/website/unit/components.test.tsx`, `tests/website/e2e/smoke.spec.ts`, and `tests/website/e2e/exhibit.spec.ts`; run full validation + repeatable desktop GPU benchmarks.

---

## 6. Verification Plan & Acceptance Criteria

- **Tests & Build Gates (`PACKAGE_MANAGER=npm ./start.sh --check-only`):**
  1. `npx tsc --noEmit` — `0` errors
  2. `npm run lint` — `0` errors (no new warnings)
  3. `npm run test:unit` — all suites pass (including new chapter/snap unit specs)
  4. `npm run build` — `10/10` static routes clean
  5. `npm run test:gated` — `3/3` SHA-256 `public/` & bundle checks pass
  6. `npm run test:e2e` — all existing specs + new specs for multicolour emblem presence, pointer/click fluid interactions, 4-beat sticky pioneer progression, anti-skip wheel burst guard, and direct `Skip to Fork →` + `Living Mosaic →` navigation.
- **Performance Validation:** Run `SKIP_REDMI=1 STAGE_TAG=phase3_after1 node scripts/performance/benchmark_stage.mjs` and `phase3_after2` at `1440×900` against `phase2b_base1`/`base2`, reporting JS `rAF` intervals (`idleRaf`, `scrollRaf`, long tasks) separately from Chrome compositor/raster timings (`ProxyMain::BeginMainFrame`, `Paint`, `RendererRasterWorker`, `JSHeapUsedSize`), plus Playwright mobile emulation (`392×753` DPR `2.75`, clearly labeled as emulation).
- **Acceptance Bar:** Zero per-frame React state updates, zero `ScrollTrigger.getAll().length > 1`, zero `public/` mutations, `Skip to Fork →` jumps straight to `#terminal-fork` without snap-back, `Living Mosaic →` navigates cleanly to `/home`, and visual equivalence preserved under `prefers-reduced-motion: reduce`.
