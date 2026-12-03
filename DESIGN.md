---
name: Obsidian Loom
description: Darkness-first archival tapestry. Deep void and graphite obsidian, living luminous thread with subtle 3D weaving, physical unfurling exhibits, bespoke milestone choreography, and restrained fluid atmosphere.
colors:
  void: "#04070C"
  obsidian-deep: "#05080C"
  obsidian-surface: "#0B131C"
  obsidian-raised: "#0D1724"
  obsidian-border: "#1C2A3D"
  graphite-rule: "rgba(245, 248, 250, 0.08)"
  
  # Focal Journey Light
  gold-spark: "#FFD700"
  gold-beam: "#F59E0B"
  gold-glow: "rgba(245, 158, 11, 0.35)"
  
  # ACM-W Brand & Luminous Filaments
  acmw-blue: "#1595D0"
  blue-glow: "rgba(21, 149, 208, 0.35)"
  ocean-teal: "#278F9B"            # Canonical brand teal (distinguished from artificial cyan neon)
  teal-glow: "rgba(39, 143, 155, 0.35)"
  acmw-pink: "#ED247A"
  pink-accent: "rgba(237, 36, 122, 0.30)"
  dusty-rose: "#C96C8E"
  
  # Typography & Foreground
  pearl-text: "#F5F8FA"
  pearl-muted: "#A0B0C0"
  pearl-faint: "#607285"
  pearl-dim: "#3A4B5C"
typography:
  display:
    fontFamily: "Playfair Display, Cormorant Garamond, Georgia, serif"
    fontWeight: 400
    lineHeight: 1.15
  editorial:
    fontFamily: "ui-serif, Georgia, Cambria, 'Times New Roman', Times, serif"
    fontWeight: 300
    lineHeight: 1.45
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontWeight: 400
    lineHeight: 1.6
  mono:
    fontFamily: "JetBrains Mono, SF Mono, Menlo, Monaco, Consolas, monospace"
    fontWeight: 400
    lineHeight: 1.4
layout:
  maxWidth: "1020px"
  safeNavbarHeight: "64px"
  presentationBand: "18% to 82% viewport height"
  mobileBreakpoint: "1024px"
---

# SSN ACM-W Design System — The Obsidian Loom

## 1. Visual World & Core Philosophy

The **Obsidian Loom** is a darkness-first digital artifact. It reimagines the browser viewport as an archival chamber where computing history is woven into physical space through living light, tactile obsidian materials, and responsive geometry.

### Core Principles
1. **Darkness-First Environment**: The canvas begins in pure void (`#04070C`). Space is defined by the emergence of light, not by pre-lit canvases or noisy background textures.
2. **Living Luminous Thread**: An unbroken multi-filament yarn path that weaves forward through history with subtle 3D depth, led by a travelling warm golden spark (`#FFD700`, `#F59E0B`).
3. **Linear, Readable Primary Chronology with Intentional Branching**: The primary historical journey remains strictly chronological and readable along the central spine, with gentle 3D lateral undulations. Intentional branching is explicitly permitted and culminates in the terminal Yggdrasil fork.
4. **Restrained Internal Obsidian Illumination**: Light radiates from within the dense obsidian material, anchor nodes, and bevels. We reject superficial neon ambient washes and fluorescent dropshadows.
5. **Physical Obsidian Scroll / Exhibit Concept (Not Generic Cards)**: Historical encounters do not live in generic SaaS rounded boxes or floating card grids. Instead, the historical artifact's trajectory or physical form becomes the exhibit's spine or leading edge, and the object physically unfurls along the thread to reveal the story.
6. **Bespoke, Historically Grounded Milestone Choreography**: Each historical milestone receives its own bespoke, historically grounded choreography. A life-size portrait cutout is one possible treatment (e.g. for pioneers with cleared archival photography), not a universal requirement; abstract computational diagrams, tactile apparatuses, or manuscript relief are equally valid treatments.
7. **Accessible, Integrated Editorial Content**: All actual narrative prose, titles, and archival quotes must remain selectable, accessible, and structured in semantic HTML/CSS, directly integrated into the exhibit substrate rather than trapped in canvas pixels.
8. **Pragmatic Rendering Architecture**:
   - **Canvas 2D**: Retained for the existing atmospheric fluid system (`LivingFluidAtmosphere.tsx`).
   - **Selected Three.js / React Three Fiber Meshes**: Permitted where specific 3D spatial objects or tactile artifacts materially elevate the experience, without mandating their installation prior to prototype evaluation.
   - **GPU Fluid Simulation**: Treated as a possible future performance enhancement to the existing fluid engine, not a forced replacement.
9. **Restrained Fluid Atmosphere**: Subtle living fluid background dynamics breathe life into the void without competing with the central editorial spine.

### Palette Discipline & Absolute Bans
- **NO Artificial Cyan Neon or Purple Gradient Clichés**: The palette is strictly disciplined to Graphite Midnight, ACM-W Blue, Ocean Teal, Warm Gold, and restrained ACM-W Pink accents.
  > [!NOTE]
  > This rule explicitly bans the artificial, high-saturation "cyberpunk cyan neon" glow trend. It does **not** ban the official, restrained ACM-W Ocean Teal brand colour (`#278F9B`), which is a foundational brand asset.
- **NO Generic Rounded Card Stacks**: No white cards, no glassmorphism floating boxes with uniform 12px radii.
- **NO Decorative AI Slop**: Every stroke, bevel, and node corresponds to an actual structural, navigational, or historical function.
- **NO Timeline Reconvergence**: Facet strands branch outward at the terminal Yggdrasil fork to independent destinations and never converge.

---

## 2. Architectural Constraints & Motion Governance

- **One Authoritative Master ScrollTrigger**: Document scroll is the single source of truth. One master GSAP narrative timeline controls the travelling light, exhibit arrival, unfurling, and fork reveal.
- **Strict Bidirectional Reversibility**: Every forward transition (scroll unfurling, connector illumination, exhibit entrance) has an exact, graceful reverse counterpart (furl collapse into a single point, exhibit fade, connector retraction).
- **Presentation Zone Containment**: All exhibits and visuals must remain inside the safe presentation zone (18% to 82% viewport height) with generous clearance below the 64px fixed navbar.
- **Point-Based Contact Trigger**: Branching connectors trigger only when the travelling spark reaches exact physical contact ($0.96 \times \text{lead}$) with the station anchor.
- **Frame Budget & Performance**: Locked 60fps across desktop and mobile. Only composite-friendly properties (`transform`, `opacity`, `clip-path`) are animated during scroll. Zero layout thrashing.
- **Accessibility & Reduced Motion**: Full compliance with `prefers-reduced-motion: reduce`. When active, all scroll scrubbing, mechanical rolling, and stroke drawing are bypassed; exhibits render immediately open and readable.

---

## 3. Experience Topology

1. **Origin in Darkness**: Restrained golden spark appears in the void; opening line *"Every possibility begins somewhere."* fades as scrolling commences.
2. **Historical Parent Timeline**: The continuous living thread draws forward, anchoring bespoke physical exhibits for verified milestones (Ada Lovelace, Grace Hopper, Margaret Hamilton, Radia Perlman, Fei-Fei Li).
3. **Terminal Yggdrasil Fork**: The completed parent line splits into six independent website facet strands (About, Events, Projects, Outreach, Team, Join Us) plus one central Home continuation.
4. **Living Mosaic Homepage**: Selecting the central strand dissolves side choices and unfolds into the organic six-region butterfly-like mosaic homepage.

---

## 4. Implementation Reference (Non-Binding Component Prototype)

The current working prototype in [`CrystallineObsidianScroll.tsx`](file:///home/nkandasamy/Desktop/acmw-website-destination/src/components/timeline/CrystallineObsidianScroll.tsx) implements the physical unfurling exhibit using a classical obsidian manuscript roll:
- Lathe-turned 32px obsidian cylindrical rollers with chiaroscuro radial gradients.
- Protruding pommel finials with metallic token rings and inset crystal cores.
- Rolling parchment sheet curl that separates from the horizontal center line.
- Signet seal medallion clasping the closed tube state.
- SplitText character-by-character feather quill calligraphy.

> [!NOTE]
> **Implementation vs. Design Constraint**: These mechanical details (quill, wax signet seal, turned pommel finials) are a specific prototype realization of the unfurling exhibit. They are **not** mandatory design system requirements. Each historical milestone is intended to receive its own historically grounded choreography and tactile physical exhibit form (e.g., woven punch-card plates, monolithic split obsidian tablets, mechanical aperture shutters, or illuminated stone relief), provided they honor the core Obsidian Loom principles of darkness, physical unfurling, and restrained illumination.
