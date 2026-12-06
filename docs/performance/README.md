# Performance Testing & Methodology

This directory documents the quality-first rendering optimizations and benchmark evidence for the **ACM-W SSN** website (`Obsidian Loom` timeline).

## Contents

- [`PHASE_2A_BENCHMARK_REPORT.md`](./PHASE_2A_BENCHMARK_REPORT.md) — Curated before/after report for Desktop GPU and physical Android (Redmi 13 5G).
- [`phase-2a-results.json`](./phase-2a-results.json) — Structured JSON summary of baseline, intermediate, and final benchmark measurements.
- [`screenshots/`](./screenshots/) — Selected visual-equivalence screenshots captured during final Desktop and Redmi 13 5G runs.

## Measurement Methodology

1. **JavaScript `requestAnimationFrame` (`rAF`) Cadence vs. Display Presentation:**
   - **JS `rAF` metrics** (`idleRaf`, `scrollRaf`, `touchScrollRaf`) measure callback intervals inside the browser renderer main thread.
   - **Display presentation metrics** (`Perfetto FrameTimeline` — `chromeFrameTimeline`, `allSurfaceFrameTimeline`) measure actual SurfaceFlinger / Android display composition deadlines independently of JS `rAF`.
   - These two layers are always reported separately. On 120Hz Android panels (`120.00001 Hz`, `13.33 ms` presentation deadline), Chrome's 60Hz `rAF` compositor can produce `Buffer Stuffing` or `on_time_finish = 0` (`jank_type = 'None'`) slices even when JS callbacks run cleanly.

2. **Reproducible Scripts (`scripts/performance/`):**
   - [`../../scripts/performance/benchmark_stage.mjs`](../../scripts/performance/benchmark_stage.mjs): Runs headed Playwright Desktop GPU (`1440×900`) and optional physical Android (`ADB_SERIAL=<serial>`) CDP + Perfetto benchmarks against a local Next.js production server (`http://127.0.0.1:3000`).
   - [`../../scripts/performance/query_perfetto.py`](../../scripts/performance/query_perfetto.py): Extracts `chromeFrameTimeline` and `allSurfaceFrameTimeline` summaries from `.pftrace` files.

### Prerequisites for Running Local Benchmarks

```bash
# 1. Start the production server
npm run build && PORT=3000 npm run start

# 2. Desktop-only benchmark (writes to benchmark-results/local/, gitignored)
SKIP_REDMI=1 STAGE_TAG=local node scripts/performance/benchmark_stage.mjs

# 3. With an authorized physical Android device (requires adb + Python perfetto/protobuf)
adb -s <SERIAL> reverse tcp:3000 tcp:3000
adb -s <SERIAL> forward tcp:9222 localabstract:chrome_devtools_remote
ADB_SERIAL=<SERIAL> PERFETTO_PYTHON=/path/to/python STAGE_TAG=local node scripts/performance/benchmark_stage.mjs
```
