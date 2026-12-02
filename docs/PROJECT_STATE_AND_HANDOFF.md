# ACM-W SSN Website — Project State & Handoff

**Last Updated:** 2026-12-02  
**Repository:** `acmw-website-destination` (`/home/nkandasamy/Desktop/acmw-website-destination`)  
**Branch / HEAD:** `feature/website-transfer` @ `da0689a` (`feat(timeline): upgrade Obsidian Loom exhibits, helical overlay, and smooth focus glide`)  
**Phase Status:** **Phase 2A COMPLETE** — Stages 1–5 rendering optimizations, Desktop GPU + physical Redmi 13 5G benchmarks (`final` + `final2`), FrameTimeline discrepancy resolution, 10-viewport × 6-pioneer responsive verification, and full regression suite verified.

---

## 1. Project Identity and Purpose

The **SSN ACM-W Website** is the public-facing digital experience for the **SSN ACM-W Student Chapter** (Sri Sivasubramaniya Nadar College of Engineering). Its goal is to present the chapter's identity, mission, events, projects, outreach, and leadership through a cohesive narrative rather than a generic club landing page.

The visitor journey begins in a dark, quiet void and traces a continuous luminous thread through six foundational computing pioneers before arriving at a terminal fork that branches into the chapter's seven destinations (`home`, `about`, `events`, `projects`, `outreach`, `team`, `join-us`) and the interactive **Living Mosaic**.

**Production Website vs. Prototype Tooling:**
- The production Next.js 16 App Router application lives in `src/app/` and `src/components/`.
- Governance and asset-clearance rules (`docs/governance/ACMW_CONTENT_LEDGER.md` and `tests/website/unit/gatedAssetBuildArtifact.test.ts`) strictly enforce what media and copy may ship in `public/` and production bundles.
- Temporary benchmarking and profiling scripts live outside the repo in the agent scratch directory (`/home/nkandasamy/.gemini/antigravity/brain/2f9ee1b6-0308-4c72-86aa-22ff742e68f8/scratch/`).

---

## 2. Design Philosophy — Obsidian Loom

The visual language is **Obsidian Loom**:
- **Obsidian / Graphite Void (`#04070C`, `#0B131C`):** Eliminates generic white/glassmorphism clutter and frames luminous elements with high contrast.
- **Opening Void & Emblem Awakening:** At `scrollY = 0`, the viewport opens in near-dark starlight; scrolling converges celestial motes into the glowing **SSN ACM-W** emblem before igniting the dual-strand helical thread downward.
- **Six Historical Pioneers & Exhibits (`PION-01` – `PION-06`):** Ada Lovelace, Grace Hopper, Katherine Johnson, Margaret Hamilton, Barbara Liskov, and Radia Perlman. Each station pairs a luminous portrait cutout with an [`ObsidianExhibit`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/exhibit/ObsidianExhibit.tsx) codex and bespoke [`PioneerArtifacts`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/exhibit/PioneerArtifacts.tsx).
- **Animated Helix, Fluid Atmosphere, Orbs & Film Grain:**
  - [`LivingHelixOverlay`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/timeline/LivingHelixOverlay.tsx) renders the rotating dual-strand helix, travelling spark, and directional light strobes.
  - [`LivingFluidAtmosphere`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/atmosphere/LivingFluidAtmosphere.tsx) simulates buoyant bioluminescent air pockets, coalescence blooms, and suspended starfield motes.
  - [`AmbientOrbCanvas`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/atmosphere/AmbientOrbCanvas.tsx) provides slow, hue-paced depth orbs synchronized to story progress.
  - Pre-baked [`film-grain.webp`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/assets/film-grain.webp) imparts subtle archival texture (`opacity-[0.032]`, `mix-blend-screen`) to prevent dark-gradient banding.
- **Terminal Fork & Living Mosaic:** [`TerminalFork`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/fork/TerminalFork.tsx) presents seven non-reconverging interactive filament branches leading to chapter facets, while [`LivingMosaic`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/mosaic/LivingMosaic.tsx) provides a six-region spatial overview.

---

## 3. User Experience and Responsive Philosophy

Agreed engineering and design principles:
1. **Equal Premium Experience:** Mobile, tablet, and desktop must all receive the full Obsidian Loom atmosphere; responsive adaptation is never permission to strip visual quality.
2. **Perceptual Fidelity First:** Hardware optimizations may change the underlying rendering mechanism (e.g., SVG `<feTurbulence>` -> pre-baked WebP, DOM orbs -> low-res Canvas, SVG `<mask>` strobe -> Canvas strobe) only when visual output remains equivalent.
3. **Immediate Native Scroll:** Document scroll is the single source of truth; no wheel hijackers or competing scroll controllers.
4. **Independent Gates:** Performance and visual equivalence are separate, mandatory gates.

**Implemented vs. Planned:**
- **Implemented:** Unified `1024px` desktop/mobile breakpoint exclusivity, height-aware compact desktop exhibition, `prefers-reduced-motion: reduce` support across all components, and Phase 2A Stages 1–5 rendering optimizations.
- **Planned (Not Yet Implemented):** Dedicated mobile timeline composition (left-shifted spine with independent portrait and landscape obsidian card) and tablet-specific Mosaic/Terminal Fork refinements.

---

## 4. Technical Architecture

| Component / Module | Responsibility |
| :--- | :--- |
| [`TimelinePage.tsx`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/pages/TimelinePage.tsx) | Top-level narrative page, GSAP `ScrollTrigger` + `quickTo` scroll proxy, `computeAmbientHueWeights`, film grain, atmosphere & orb mounting |
| [`ThreadTimeline.tsx`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/timeline/ThreadTimeline.tsx) | Historical SVG spine, milestone stations, exhibition positioning, `?strobe=svg` fallback toggle |
| [`LivingHelixOverlay.tsx`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/timeline/LivingHelixOverlay.tsx) | Viewport-scoped Canvas 2D helix, pre-baked emblem/halo sprites, typed-array curve sweep, Canvas strobe & forward flow rays |
| [`LivingFluidAtmosphere.tsx`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/atmosphere/LivingFluidAtmosphere.tsx) | Fluid air-pocket physics, cached `128×128` radial gradient sprites, celestial motes |
| [`AmbientOrbCanvas.tsx`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/atmosphere/AmbientOrbCanvas.tsx) | Consolidated `0.25×` resolution Canvas compositing the 4 ambient depth orbs + 52s shimmer sweep |
| [`ObsidianExhibit.tsx`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/exhibit/ObsidianExhibit.tsx) | Pioneer exhibition card, open/closed choreography, archival typography |
| [`PioneerArtifacts.tsx`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/exhibit/PioneerArtifacts.tsx) | Bespoke SVG/Canvas archival artifacts per pioneer |
| [`TerminalFork.tsx`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/fork/TerminalFork.tsx) | Seven-branch interactive SVG spring-physics fork with `IntersectionObserver` + settle gating |
| [`LivingMosaic.tsx`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/mosaic/LivingMosaic.tsx) | Interactive six-region chapter mosaic |
| [`journeyScroll.ts`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/state/journeyScroll.ts) | Scroll range calculation, camera world-offset mapping, and dwell-map math |

**Data & Animation Flow:**
Native `window.scrollY` drives a single GSAP `quickTo` proxy in `TimelinePage.tsx`, which computes `historyProgress`, `cameraOffsetPx`, and `forkProgress` via `journeyScroll.ts` and dispatches them to `ThreadTimeline` and `TerminalFork` without React re-renders per frame.

---

## 5. Phase 1 — Audit and Discovery

- **Physical Android Baseline (Redmi 13 5G, `2406ERN9CI`, serial `e525fef3`, Android 15, `392×753`, `DPR=2.75`):**
  - Idle `rAF`: `26.3 fps` (`mean 38.07 ms`, `p50 33.4 ms`, `p95 50.1 ms`, `100% > 20 ms`).
  - Touch Scroll `rAF`: `13.1 fps` (`mean 76.51 ms`, `p50 66.9 ms`, `p95 117 ms`, `max 200.5 ms`, `85.5% > 34 ms`, `touchLongTasks: [93]`, `jsHeapUsedMB: 14.5`).
  - Perfetto `chromeFrameTimeline`: `163/163` (`100%`) missed App Deadline (`maxDurMs: 32.13`); `allSurfaceFrameTimeline`: `331` frames, `94.26%` missed deadlines (`p50 26.36 ms`, `p95 130.88 ms`, `max 165.76 ms`).
- **Desktop GPU Baseline (`1440×900`, `DPR=1`, AMD Radeon Renoir `radeonsi renoir ACO`):**
  - Idle `rAF`: `60.0 fps` (`mean 16.68 ms`).
  - Wheel Scroll `rAF`: `17.4 fps` (`mean 57.41 ms`, `86.9% > 34 ms`, `scrollLongTasks: [59]`), `RendererRasterWorker` `795.0 ms` (`58` calls), `CommandBuffer::Flush` `829.8 ms` (`60` calls), `DirectRenderer::DrawRenderPass` `306.0 ms` (`1594` calls).
- **Root Causes Identified:** Runtime `<feTurbulence>` SVG rasterization, 8 stacked DOM orb/sweep nodes with per-scroll CSS `transition-opacity` churn, per-frame `createRadialGradient` + `shadowBlur` calls in Canvas loops, and a `10,500px` SVG `<mask id="parentThreadRevealMask">` with infinite CSS `stroke-dashoffset` animations.

---

## 6. Phase 2A — Rendering Optimization Implementation

- **Stage 1 (Breakpoint & Layout):** Unified `1024px` breakpoint exclusivity, removed `#cardTraceGlow`, and implemented height-aware compact desktop exhibition in `ThreadTimeline.tsx`, `ObsidianExhibit.tsx`, `TimelinePage.tsx`, and `globals.css`.
- **Stage 2 (Pre-Baked Film Grain):** Replaced runtime `<feTurbulence>` SVG in `TimelinePage.tsx` with `src/assets/film-grain.webp` (`256×256`, `92 KB`, `512px` repeat). Preserved `opacity-[0.032]` and `mix-blend-screen`.
- **Stage 3 (Consolidated Ambient Orbs):** Replaced 8 DOM orb/sweep nodes and per-scroll CSS transitions in `TimelinePage.tsx` with `AmbientOrbCanvas.tsx` (`0.25×` resolution, pre-rendered `160×160` sprites, `Math.SQRT2` farthest-corner radius parity).
- **Stage 4 (Canvas Sprite & Zero-GC Caching):**
  - `LivingFluidAtmosphere.tsx`: Cached `128×128` radial gradient sprites (`glowSpriteCache`), adaptive `SCALE` (`0.5` mobile / `0.6` desktop) with `visualScale` normalization.
  - `LivingHelixOverlay.tsx`: Moved canvas resize to `measureLayout`, pre-baked 5 `shadowBlur` emblem passes and radial halos into static offscreen sprites, switched helix curve sweep to `Float32Array` buffers with O(1) monotonic centerline cursor.
- **Stage 5 (Canvas Strobe & Forward Flow Rays):** Rendered strobe halo, pulse, ripple, and forward flow rays in `LivingHelixOverlay.tsx` clipped to the viewport slice, removing the `10,500px` SVG `<mask>` and CSS `stroke-dashoffset` repaints on client mount (`?strobe=svg` preserved as fallback; SSR HTML retains SVG IDs for unit tests).

---

## 7. Performance Results

**Headed Desktop GPU (`1440×900`, `DPR=1`, AMD Radeon Renoir, Chrome via `benchmark_stage.mjs`):**

| Stage | Scroll `rAF` FPS | Mean Frame | Frames `> 34ms` | Scroll LongTasks | `RendererRasterWorker` | `CommandBuffer::Flush` | JS Heap |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Baseline (`perf_base.json`) | `17.4 fps` | `57.41 ms` | `86.9%` | `[59]` (`1`) | `795.0 ms` (`58` calls) | `829.8 ms` (`60` calls) | `8.7 MB` |
| Stage 2 (Baked Grain) | `19.9 fps` | `50.27 ms` | `80.0%` | `[]` (`0`) | `743.1 ms` (`57` calls) | `777.8 ms` (`59` calls) | `11.5 MB` |
| Stage 3 (Ambient Canvas) | `22.0 fps` | `45.48 ms` | `66.2%` | `[]` (`0`) | `534.0 ms` (`48` calls) | `533.6 ms` (`48` calls) | `11.8 MB` |
| Stage 4 (Sprite/GC Cache) | `20.9 fps` | `47.78 ms` | `70.3%` | `[]` (`0`) | `701.4 ms` (`58` calls) | `700.8 ms` (`58` calls) | `9.1 MB` |
| **Final Default (`final`)** | **`30.7 fps`** | **`32.58 ms`** | **`9.3%`** | **`[]` (`0`)** | **`27.9 ms` (`2` calls, `-96.5%`)** | **`27.9 ms` (`2` calls, `-96.6%`)** | **`9.9 MB`** |

- Idle Desktop GPU remained locked at `60.0 fps` (`16.68 ms` mean, `0` longtasks).

**Physical Redmi 13 5G (`392×753`, `DPR=2.75`, Chrome/158 Android, `e525fef3` via `benchmark_stage.mjs`):**

*JavaScript `rAF` Callback Intervals:*

| Metric | Baseline (`perf_base.json`) | Final Default (`perf_final.json`) | Delta |
| :--- | :---: | :---: | :---: |
| Idle `rAF` FPS / Mean | `26.3 fps` / `38.07 ms` (`27.8% >34ms`) | **`59.9 fps` / `16.71 ms` (`0% >20ms`)** | **`+127.8%` FPS** |
| Touch-Scroll `rAF` FPS / Mean | `13.1 fps` / `76.51 ms` (`85.5% >34ms`) | **`54.9 fps` / `18.23 ms` (`0.3% >34ms`)** | **`+319.1%` FPS** |
| Touch-Scroll `p95` / `max` | `117.0 ms` / `200.5 ms` | **`33.4 ms` / `116.9 ms`** | **`-71.5%` p95** |
| Touch LongTasks / JS Heap | `[93]` / `14.5 MB` | **`[73]` / `7.5 MB`** | **`-48.3%` Heap** |

*Display Presentation (`Perfetto FrameTimeline`, measured independently of JS `rAF`):*

| Metric | Baseline (`perf_base.json`) | Final Default (`perf_final.json`) | Delta |
| :--- | :---: | :---: | :---: |
| `chromeFrameTimeline` Missed Deadlines | `100.00%` (`0/163` on-time) | **`56.23%` (`144/329` on-time, `p95: 20.6 ms`)** | **`-43.77 pp`** |
| `allSurfaceFrameTimeline` Missed Deadlines | `94.26%` (`19/331` on-time) | **`27.65%` (`484/669` on-time)`** | **`-66.61 pp`** |
| `allSurfaceFrameTimeline` `p50` / `p95` / `max` | `26.36` / `130.88` / `165.76 ms` | **`15.44` / `18.23` / `31.79 ms`** | **`-86.1%` p95** |

- **Thermal & Memory (Redmi):** `MemAvailable` `2527480 kB -> 2502812 kB` (of `7598684 kB`); CPU thermal sensors `46.3–49.6°C -> 47.3–52.6°C`.
- **Repeat Run (`final2`) & FrameTimeline Discrepancy Resolution:**
  - Repeat Redmi run (`final2`) confirmed `idleRaf: 59.9 fps`, `touchScrollRaf: 47.9 fps` (`20.87 ms` mean, `p95: 33.5 ms`, `3.6% >34ms`), `chromeFrameTimeline` `missedDeadlinePct: 50.16%` (`153/307` on-time), `allSurfaceFrameTimeline` `missedDeadlinePct: 24.34%` (`485/641` on-time).
  - Querying `actual_frame_timeline_slice` vs `expected_frame_timeline_slice` in `/tmp/acmw_final2.pftrace` resolved why `chromeFrameTimeline.missedDeadlinePct` remained ~50%: out of `154` `notOnTimeFinish` Chrome slices, **`142` (`92.2%`) had `jank_type = 'None'`** with `avg_dur_ms = 1.37 ms` and `avg_lateness_ms = -14.43 ms` (finishing early against the Redmi's `120.00001 Hz` / `13.33 ms` active display mode). Genuine `App Deadline Missed` frames were only **`12` slices (`3.9%`, `avg_lateness_ms = 7.47 ms`)**, plus `116` `Buffer Stuffing` slices (`on_time_finish = 1`, `avg_lateness_ms = 4.11 ms`) from Chrome's 60Hz compositor queuing into SurfaceFlinger's 120Hz VSync.
- **Visual Equivalence:** Desktop (`01–06`) and Redmi (`01–04`) `phase2a_final_*` screenshots verified cleanly with Obsidian Loom visuals intact.

---

## 8. Test and Verification Status

Latest verified suite results (after final code edits):
- `npx tsc --noEmit` — **Passed** (`0` errors)
- `npm run lint` — **Passed** (`0` errors; pre-existing warnings only)
- `npm run test:unit` — **Passed** (`7` files, `48/48` tests)
- `npm run test:gated` — **Passed** (`1` file, `3/3` asset-clearance checks)
- `npm run build` — **Passed** (`10/10` static routes)
- `npm run test:e2e` — **Passed** (`21/21` Playwright specs across desktop, tablet, mobile, reduced-motion, and `1023px–1200px` breakpoint cases)
- **Short-wide responsive verification (`verify_closeout.mjs` across 10 viewports `1024×480`–`1440×900` × 6 pioneers × closed/open, 120 checks):** **0 navigation overlaps**, **0 horizontal overflows (`overflowX: false`, `exClippedX: false`)**, **0 portrait aspect distortions (`ratioDiff: 0`)**, continuous `clamp()` typography (`23px` @ `480px` → `30.007/30.059/30.111px` @ `759/760/761px` → `36px` @ `900px`), and continuous live-resize `open` state across `1440×759 → 760 → 761 → 900` (`exTop: 187 → 186 → 185 → 110`). `112/120` checks settled cleanly; the 8 remaining entries were scroll-positioning artifacts in `verify_closeout.mjs` (plateau-edge `transitioning`/`closed` or off-center `exTop` where the exhibit height still fit within `vh`). E2E test #21 (`fits short-wide desktop exhibition without mobile fallback, clipping, or nav overlap`) also passed.

---

## 9. Current Git and Working-Tree State

- **Branch / HEAD:** `feature/website-transfer` @ `da0689a`
- **Staged:** `docs/ACMW_CONTENT_LEDGER.md` (deletion staged pre-Phase 2A)
- **Modified (Phase 2A + pre-existing):** `src/app/globals.css`, `src/components/atmosphere/LivingFluidAtmosphere.tsx`, `src/components/exhibit/ObsidianExhibit.tsx`, `src/components/pages/TimelinePage.tsx`, `src/components/timeline/LivingHelixOverlay.tsx`, `src/components/timeline/ThreadTimeline.tsx`, `tests/website/e2e/smoke.spec.ts`, `tests/website/unit/components.test.tsx`, plus pre-existing governance/data/facet edits (`docs/governance/ACMW_CONTENT_LEDGER.md`, `src/components/pages/FacetPage.tsx`, `src/data/*`, `tests/website/support/*`, `tests/website/unit/contentValidation.test.ts`, `tests/website/unit/gatedAssetBuildArtifact.test.ts`).
- **New / Untracked:** `src/assets/film-grain.webp`, `src/components/atmosphere/AmbientOrbCanvas.tsx`, `docs/PROJECT_STATE_AND_HANDOFF.md`, plus pre-existing untracked files (`.agent`, `.agents/`, `DESIGN.md`, `PRODUCT.md`, `docs/OBSIDIAN_LOOM_INTEGRATION_RUNBOOK.md`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `start.sh`, `tests/website/e2e/exhibit.spec.ts`).
- **Scratch Scripts (Outside Repo):** `/home/nkandasamy/.gemini/antigravity/brain/2f9ee1b6-0308-4c72-86aa-22ff742e68f8/scratch/benchmark_stage.mjs`, `query_perfetto.py`, `perf_*.json`.

---

## 10. Outstanding Work and Known Risks

- **External Hardware Limitation:**
  - Cross-browser verification on physical **iOS Safari** (no physical iOS device attached).
- **P1:**
  - Mobile historical timeline composition (left-shifted spine, independent portrait + landscape obsidian card).
  - Tablet Mosaic and Terminal Fork responsiveness.
  - Cross-browser verification (especially iOS Safari).
- **P2:**
  - Separate `journeyScroll.ts` camera dwell and scroll easing refinement.
  - Automated performance regression gating.

---

## 11. Agreed Engineering Rules

- Preserve existing work and reuse current components/utilities; no new runtime npm dependencies without review.
- No commits, pushes, or merges without explicit approval.
- Never remove premium visual effects merely to improve a benchmark; optimize algorithms and rendering paths first.
- Maintain reference screenshots and visual-equivalence checks alongside performance benchmarks.
- Report simulated/desktop and physical-device results separately; never extrapolate physical-device numbers.

---

## 12. Immediate Next Steps

1. **Review diff & screenshots:** Inspect `git status -s`, `docs/PROJECT_STATE_AND_HANDOFF.md`, and `phase2a_final_*` screenshots.
2. **Commit** approved Phase 2A changes and handoff documentation when ready.
3. **Begin Phase 2B** (mobile timeline composition, tablet Mosaic/Fork adaptations, and remaining `chromeFrameTimeline` `Buffer Stuffing` investigation if desired).

---

## 13. AI Agent Handoff

- **Project:** SSN ACM-W Student Chapter website (`Obsidian Loom` narrative timeline + Terminal Fork + Living Mosaic).
- **Repo / Branch:** `/home/nkandasamy/Desktop/acmw-website-destination` on `feature/website-transfer` (`da0689a`).
- **Current State:** Phase 2A Stages 1–5 are complete and passing `tsc`, `lint`, `test:unit` (`48/48`), `test:gated` (`3/3`), `build` (`10/10`), and `test:e2e` (`21/21`). Desktop scroll FPS improved from `17.4` to `30.7 fps` (`-96.5%` raster worker time); physical Redmi 13 5G touch-scroll `rAF` improved from `13.1` to `54.9 fps` (idle `26.3 -> 59.9 fps`), and SurfaceFlinger `allSurfaceFrameTimeline` missed deadlines dropped from `94.26%` to `27.65%`.
- **Immediate Next Task:** Review and commit Phase 2A + `docs/PROJECT_STATE_AND_HANDOFF.md`, then proceed to responsive mobile/tablet refinements (Phase 2B).
- **Do Not Change Without Approval:** `journeyScroll.ts` camera/dwell curves, `public/` gated assets (`gatedAssetBuildArtifact.test.ts`), or git history (no commit/push/merge).
