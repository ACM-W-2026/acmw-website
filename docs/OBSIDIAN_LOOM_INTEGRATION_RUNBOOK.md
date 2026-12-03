# Obsidian Loom — Production Integration Runbook & Engineering Reference

## 1. Overview & Architecture

This runbook documents the architecture, component ownership, animation contracts, and verification procedures for the **Obsidian Loom** production upgrade within the SSN ACM-W website (`acmw-website-destination`).

The implementation integrates:
1. The approved architectural **Obsidian Exhibit** card (`ObsidianExhibit.tsx`) and physical vector artifacts (`PioneerArtifacts.tsx`).
2. The unified **Timeline** encounter lifecycle driven by the master ScrollTrigger with bidirectional hysteresis clamping.
3. The enhanced **Living Fluid Atmosphere** Canvas 2D engine featuring volcanic obsidian depth, celestial particulate motes, and dynamic narrative encounter tracking via a shared mutable ref.

---

## 2. Component Hierarchy & Ownership

```
<TimelinePage> (Root Master Controller & historyProgressRef Owner)
 ├── <LivingFluidAtmosphere> (Fixed Background Canvas: Air Pockets & Celestial Motes)
 ├── <div> Ambient Depth Orbs (4 Gradients Paced by computeAmbientHueWeights)
 ├── <ThreadTimeline> (Authoritative Chronological Stage)
 │    ├── <svg #thread-timeline> (Central Luminous Thread Path)
 │    │    ├── <path #timeline-thread-core> (Braided Silk Vector)
 │    │    └── <circle data-testid="travelling-golden-bead"> (Travelling Spark)
 │    └── Milestone Encounters (PION-01 .. PION-06)
 │         ├── Left Wing: Pioneer Archival Cutout & Year Badge
 │         ├── Center Corridor: Thread Path & Spark Clearance (30% Width)
 │         └── Right Wing: <ObsidianExhibit>
 │              ├── <AdaAnalyticalEngineArtifact> (Closed State, p=0)
 │              ├── Upper Mantle & Lower Plinth (Decoupled Housing)
 │              ├── Lateral Hinge Spines & Telescoping Guide Rails
 │              └── Archival Parchment + <ObsidianFlameCanvas> (Open State, p=1)
 └── <TerminalFork> (Terminal Continuation Stage)
      ├── 7 Outgoing Continuous Fibre Paths
      └── Interactive Facet Branch Endpoints
```

### Responsibility Matrix:
- **`TimelinePage.tsx`**: Owns the single document ScrollTrigger. Computes normalized narrative progress `historyProgress` via `mapJourneyProgress` and updates `historyProgressRef.current`. Passes `historyProgressRef` to `LivingFluidAtmosphere` and `ThreadTimeline` with zero React re-renders.
- **`ThreadTimeline.tsx`**: Owns the central SVG luminous thread, travelling spark, and milestone encounter hysteresis calculations. Directly scrubs `<ObsidianExhibit />` via `setProgress(localP)` when inside the encounter window, and calls `reset()` when outside.
- **`ObsidianExhibit.tsx`**: Owns the physical mechanical transformation of the architectural exhibit card. Exposes `setProgress(p)` and `reset()` via forwardRef handle.
- **`LivingFluidAtmosphere.tsx`**: Owns the full-page Canvas 2D ambient background. Reads `historyProgressRef.current` inside `requestAnimationFrame` (0 DOM reads) to dynamically illuminate nearby particles as the narrative spark approaches.

---

## 3. Reused Components & Source Mapping

| Component | Source in Prototype | Production Destination | Adaptation Details |
| :--- | :--- | :--- | :--- |
| `ObsidianExhibit` | `proto:src/components/prototype/ObsidianExhibit.tsx` | `prod:src/components/exhibit/ObsidianExhibit.tsx` | Transferred directly. Imports `./PioneerArtifacts`. Exposes `setProgress` and `reset`. |
| `PioneerArtifacts` | `proto:src/components/prototype/PioneerArtifacts.tsx` | `prod:src/components/exhibit/PioneerArtifacts.tsx` | Transferred directly. Contains vector SVG artifacts (`AdaAnalyticalEngineArtifact`, etc.). Zero binary assets. |
| `.obsidian-closed-init` | `proto:src/app/globals.css` | `prod:src/app/globals.css` | Scoped CSS rule ensuring deterministic closed state at SSR, preventing FOUC reload flash. |

---

## 4. Animation & Progress Scrubbing Contract

### Encounter Calculation in `ThreadTimeline.tsx`:
```typescript
const enterThreshold = isExhibitionViewport ? (anchorP - leadP * 0.40) : (approachP + leadP * 0.40);
const peakThreshold = isExhibitionViewport ? anchorP : (approachP + leadP * 0.82);
const recedeThreshold = isExhibitionViewport ? (anchorP + leadP * 0.90) : recedeP;

if (progress < enterThreshold || progress > recedeThreshold) {
  // Strictly clamp to closed outside the encounter window
  scrollRefs.current[m.id]?.reset();
} else if (progress <= peakThreshold) {
  // Approach: 0.0 -> 1.0 (closed artifact to fully open monument)
  const denom = peakThreshold - enterThreshold;
  const localP = denom > 0 ? (progress - enterThreshold) / denom : 1;
  scrollRefs.current[m.id]?.setProgress(Math.max(0, Math.min(1, localP)));
} else {
  // Departure: 1.0 -> 0.0 (open monument to closed artifact)
  const denom = recedeThreshold - peakThreshold;
  const localP = denom > 0 ? 1 - (progress - peakThreshold) / denom : 0;
  scrollRefs.current[m.id]?.setProgress(Math.max(0, Math.min(1, localP)));
}
```

---

## 5. Responsive Viewport Scaling & Safety Band

To maintain the strict safe presentation band (18% to 82% viewport height) and prevent clipping under the top navbar:

| Viewport Category | Resolution | Scale Factor | Rendered Size | Column Fit |
| :--- | :--- | :--- | :--- | :--- |
| **Small Laptop / iPad** | $1024\text{px} \times 768\text{px}$ | `0.84` | $310.8\text{px} \times 470.4\text{px}$ | Fits $342\text{px}$ net column; $491\text{px}$ band |
| **Standard Laptop** | $1280\text{px} \times 800\text{px}$ | `0.90` | $333\text{px} \times 504\text{px}$ | Fits $432\text{px}$ net column; $512\text{px}$ band |
| **Desktop / Retina** | $1440\text{px} \times 900\text{px}$ | `1.00` | $370\text{px} \times 560\text{px}$ | Fits $488\text{px}$ net column; $576\text{px}$ band |
| **Mobile** | $< 1024\text{px}$ | `scale(0.88)` | Max $340\text{px}$ width | Stacked single-column layout |

---

## 6. Atmosphere & Dynamic Spark Proximity

- In `TimelinePage.tsx`, `historyProgressRef: useRef<number>(0)` is updated on every master ScrollTrigger tick.
- In `LivingFluidAtmosphere.tsx`, the Canvas animation loop reads `historyProgressRef.current`:
  - When `currentP` approaches Ada Lovelace's anchor ($\approx 0.12$), celestial motes in the presentation band experience proximity luminescence:
  - `alpha = m.baseAlpha + goldLum * 0.16`
  - Color dynamically blends to Warm Champagne Gold (`rgba(244, 199, 121, alpha)`).
- Zero DOM queries (`getBoundingClientRect` is never called). Zero React re-renders.

---

## 7. Verification Results & Acceptance Status

All post-implementation verification gates have completed with 100% green status:

1. **TypeScript Typecheck (`npx tsc --noEmit`)**:
   - Exit code: 0 (Zero type errors).
2. **ESLint (`npm run lint`)**:
   - Exit code: 0 (Zero errors; pre-existing baseline warnings preserved untouched).
3. **Unit Tests (`npm run test:unit`)**:
   - 7 test files passed, 42/42 tests passing (including new `ObsidianExhibit` SSR unit test).
4. **Gated Asset Security (`npm run test:gated`)**:
   - 3/3 tests passed. Public directory contains strictly 31 authorized assets. Zero unauthorized binary assets added.
5. **Next.js Production Build (`npm run build`)**:
   - Exit code: 0. Compiled successfully in 2.0s; 10/10 static pages prerendered.
6. **Playwright E2E Smoke Tests (`npm run test:e2e`)**:
   - 14/14 tests passed across all canonical website routes, keyboard accessibility, and reduced motion.
7. **SSR Acceptance Tests**:
   - Cold initial load renders closed artifact baseline; `.obsidian-closed-init` verified in SSR DOM. Zero FOUC.
   - Reload with scroll restoration around Ada encounter: 0 React hydration mismatch errors.
8. **Card-Fidelity Acceptance Test**:
   - Verified that integrated card matches Prototype Hub reference at $1440\text{px} \times 900\text{px}$.
   - Stepped crown geometry (`AdaLovelaceUpperMantle`), lower plinth (`AdaLovelaceLowerPlinth`), Note G algorithm, Jacquard punch-card matrix, and internal flame canvas confirmed present.

---

## 8. Non-Destructive Rollback Procedure

If a targeted rollback is ever required:
1. **Do NOT run blanket Git reset/clean commands**: Never run `git checkout`, `git reset`, `git clean`, or `git stash` (this protects user docs in `.agent/`, `.agents/`, `DESIGN.md`, `PRODUCT.md`).
2. **Remove Only Created Files**:
   ```bash
   rm -f src/components/exhibit/ObsidianExhibit.tsx
   rm -f src/components/exhibit/PioneerArtifacts.tsx
   rm -f docs/OBSIDIAN_LOOM_INTEGRATION_RUNBOOK.md
   rmdir src/components/exhibit 2>/dev/null || true
   ```
3. **Revert Only Verified Modified Changes**:
   - In `src/app/globals.css`: delete the `.obsidian-closed-init` block.
   - In `src/components/timeline/ThreadTimeline.tsx`: restore `CrystallineObsidianScroll` import and slot.
   - In `src/components/pages/TimelinePage.tsx`: remove `historyProgressRef`.
   - In `src/components/atmosphere/LivingFluidAtmosphere.tsx`: revert `APPROVED_PALETTES`.
   - In `tests/website/unit/components.test.tsx`: remove `ObsidianExhibit` test case.
4. **Stop-and-Report Guardrail**: If any file conflict arises, halt immediately and report to the user.

---

## 9. Extension Guide for Remaining Pioneers (PION-02 to PION-06)

When the mechanical transformation SVGs for Pioneers 02 through 06 are ready:
1. Add their respective physical artifact models in `src/components/exhibit/PioneerArtifacts.tsx`.
2. Connect their theme definitions in `src/components/exhibit/ObsidianExhibit.tsx` (`PIONEER_THEMES`).
3. In `ThreadTimeline.tsx`, each milestone's right wing will automatically render the corresponding pioneer exhibit with its custom colorway and physical artifact!
