# Phase 2A Benchmark Report — Quality-First Rendering Optimization

**Scope:** Phase 2A Stages 1–5 (`Obsidian Loom` timeline, ambient atmosphere, helix & strobe rendering)  
**Structured Data:** [`phase-2a-results.json`](./phase-2a-results.json)

---

## 1. Optimization Summary (Stages 1–5)

1. **Stage 1 — Breakpoint Alignment & Dead-Effect Cleanup:** Unified desktop/mobile lane mutual exclusivity (`1024px`) and removed unused `cardTraceGlow`.
2. **Stage 2 — Pre-Baked Film Grain:** Replaced runtime SVG `feTurbulence` filter with a pre-baked `256×256` WebP tile (`src/assets/film-grain.webp`, `92 KB`).
3. **Stage 3 — Consolidated Ambient Orb Canvas:** Replaced 8 overlapping DOM/CSS blurred orb nodes with `AmbientOrbCanvas.tsx` (`0.25×` resolution canvas).
4. **Stage 4 — Sprite Caching & Allocation Elimination:** Pre-baked radial gradient sprites (`128×128`) in `LivingFluidAtmosphere.tsx` and emblem/halo sprites + `Float32Array` typed buffers + `O(1)` centerline cursor in `LivingHelixOverlay.tsx`.
5. **Stage 5 — Viewport Canvas Strobe & Forward-Flow Rays:** Replaced continuous SVG `strokeDashoffset` / blur updates with viewport-culled Canvas strobe & ray rendering (with `?strobe=svg` fallback preserved).

---

## 2. Desktop GPU Results (`1440×900`, `DPR=1`, Headed Chrome)

- **Hardware / Browser:** `ANGLE (AMD, AMD Radeon Graphics (radeonsi renoir ACO), OpenGL ES 3.2)`
- **Idle `rAF`:** Locked at **`60.0 fps`** (`16.67–16.68 ms` mean, `0` long tasks) across baseline and final runs.

| Stage | Scroll `rAF` FPS | Mean Interval | Frames `> 34ms` | Scroll LongTasks | `RendererRasterWorker` | `CommandBuffer::Flush` | JS Heap |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Baseline (`perf_base.json`) | `17.4 fps` | `57.41 ms` | `86.9%` | `[59]` (`1`) | `795.0 ms` (`58` calls) | `829.8 ms` (`60` calls) | `8.7 MB` |
| Stage 2 (Baked Grain) | `19.9 fps` | `50.27 ms` | `80.0%` | `[]` (`0`) | `743.1 ms` (`57` calls) | `777.8 ms` (`59` calls) | `11.5 MB` |
| Stage 3 (Ambient Canvas) | `22.0 fps` | `45.48 ms` | `66.2%` | `[]` (`0`) | `534.0 ms` (`48` calls) | `533.6 ms` (`48` calls) | `11.8 MB` |
| Stage 4 (Sprite/GC Cache) | `20.9 fps` | `47.78 ms` | `70.3%` | `[]` (`0`) | `701.4 ms` (`58` calls) | `700.8 ms` (`58` calls) | `9.1 MB` |
| **Final (`final`)** | **`30.7 fps`** | **`32.58 ms`** | **`9.3%`** | **`[]` (`0`)** | **`27.9 ms` (`2` calls)** | **`27.9 ms` (`2` calls)** | **`9.9 MB`** |
| **Final Repeat (`final2`)** | **`33.3 fps`** | **`30.05 ms`** | **`4.3%`** | **`[]` (`0`)** | **`52.1 ms` (`5` calls)** | **`82.6 ms` (`7` calls)** | **`9.1 MB`** |

---

## 3. Physical Android Results (Xiaomi Redmi 13 5G)

- **Environment:** `392×753` CSS viewport, `DPR=2.75`, Chrome/158 Android, display active render mode **`1080×2460 @ 120.00001 Hz`** (`13.33 ms` presentation deadline).

### A. JavaScript `rAF` Callback Cadence

| Metric | Baseline (`perf_base.json`) | Final (`final`) | Repeat (`final2`) |
| :--- | :---: | :---: | :---: |
| Idle `rAF` FPS / Mean | `26.3 fps` / `38.07 ms` (`27.8% >34ms`) | **`59.9 fps` / `16.71 ms` (`0% >20ms`)** | **`59.9 fps` / `16.71 ms` (`0% >20ms`)** |
| Touch-Scroll `rAF` FPS / Mean | `13.1 fps` / `76.51 ms` (`85.5% >34ms`) | **`54.9 fps` / `18.23 ms` (`0.3% >34ms`)** | **`47.9 fps` / `20.87 ms` (`3.6% >34ms`)** |
| Touch-Scroll `p95` / `max` | `117.0 ms` / `200.5 ms` | **`33.4 ms` / `116.9 ms`** | **`33.5 ms` / `83.5 ms`** |
| Touch LongTasks / JS Heap | `[93]` / `14.5 MB` | **`[73]` / `7.5 MB`** | **`[66]` / `10.9 MB`** |

### B. Display Presentation (`Perfetto FrameTimeline`, Independent of JS `rAF`)

| Metric | Baseline (`perf_base.json`) | Final (`final`) | Repeat (`final2`) |
| :--- | :---: | :---: | :---: |
| `chromeFrameTimeline` Missed Deadlines | `100.00%` (`0/163` on-time) | **`56.23%`** (`144/329` on-time, `p95: 20.6 ms`) | **`50.16%`** (`153/307` on-time, `p95: 25.69 ms`) |
| `allSurfaceFrameTimeline` Missed Deadlines | `94.26%` (`19/331` on-time) | **`27.65%`** (`484/669` on-time) | **`24.34%`** (`485/641` on-time) |
| `allSurfaceFrameTimeline` `p50` / `p95` / `max` | `26.36` / `130.88` / `165.76 ms` | **`15.44` / `18.23` / `31.79 ms`** | **`15.47` / `21.92` / `31.72 ms`** |

- **FrameTimeline Discrepancy Resolution:** Querying `actual_frame_timeline_slice` vs `expected_frame_timeline_slice` in `final2` showed that out of `154` `notOnTimeFinish` Chrome slices (`50.16%`), **`142` (`92.2%`) had `jank_type = 'None'`** (`avg_dur_ms = 1.37 ms`, `avg_lateness_ms = -14.43 ms`, finishing early against the `120Hz` panel). Genuine `App Deadline Missed` frames were **`12` slices (`3.9%`, `avg_lateness_ms = 7.47 ms`)**, plus `116` `Buffer Stuffing` slices (`on_time_finish = 1`, `avg_lateness_ms = 4.11 ms`) from Chrome's 60Hz compositor queuing into SurfaceFlinger's 120Hz VSync.
- **Thermal & Memory (`Redmi`):** `MemAvailable` `2527480 kB -> 2502812 kB` (`final`) / `2378780 kB -> 2302404 kB` (`final2`); CPU thermals stayed within `44.6–52.6°C`.

---

## 4. Visual Fidelity & Untested Platforms

- **Visual Equivalence:** Verified across Desktop (`screenshots/desktop_01_emblem.png`, `screenshots/desktop_02_helix_strobe_fluid.png`) and Redmi 13 5G (`screenshots/redmi_02_helix_fluid_orbs.png`, `screenshots/redmi_03_milestone_mobile.png`) with Obsidian Loom grain, orbs, helix, fluid, and Canvas strobe/rays intact.
- **Untested Platforms:** Physical **iOS Safari** remains unverified (no physical iOS device attached).
