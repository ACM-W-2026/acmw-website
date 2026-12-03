# Product Context — SSN ACM-W Website

<!-- impeccable:product-schema 1 -->

## Platform

web (Next.js 16 App Router, TypeScript, Tailwind CSS, GSAP / ScrollTrigger)

## Users

1. **Undergraduate & Graduate Students**: Exploring ACM-W membership, technical workshops, coding circles, hackathons, and mentorship opportunities.
2. **Faculty & Academic Leadership**: Evaluating chapter governance, research initiatives, faculty sponsorships, and conference participation.
3. **Industry Partners & Speakers**: Looking to collaborate on technical tech talks, guest lectures, internships, and women-in-tech sponsorships.
4. **Prospective Members & Visitors**: Experiencing the chapter's digital flagship, exploring the history of women in computing, and navigating to specific chapter facets.

## Product Purpose

The official digital home and flagship experience of the **SSN ACM-W Student Chapter** (SSN College of Engineering). It fulfills two harmonious roles:

1. **An Immersive Historical Narrative ("The Thread We Carry")**: A darkness-first, cinematic journey honoring the lineage of computing pioneers through an unbroken living thread, bespoke unfurling exhibits, and historically grounded milestone choreography.
2. **A Production-Grade Chapter Portal**: Six independent, accessible, deep-linkable facet destinations (About, Events, Projects, Outreach, Team, Join Us) and an organic six-region Living Mosaic homepage.

Success is measured by:
- **Craft and Distinction**: Zero generic AI-generated cards, zero SaaS clichés, and full commitment to the custom **Obsidian Loom** visual world.
- **Performance**: Rock-solid 60fps native-scroll synchronization, lightweight memory consumption, and zero layout thrashing.
- **Accessibility & Rigor**: Complete `prefers-reduced-motion` compliance, WCAG AA/AAA contrast compliance, and fail-closed asset governance.

## Positioning

The SSN ACM-W website stands as the antithesis of formulaic student-club templates and fluorescent AI-slop marketing sites. It pairs the dignity of an archival museum exhibit with the fluid physics and tactile responsiveness of a modern digital canvas.

## Operating Context

- **Framework**: Next.js 16 (App Router, Turbopack, React 19).
- **Styling**: Tailwind CSS with custom obsidian, graphite, luminous filament, and gold tokens.
- **Motion Engine**: One authoritative master GSAP timeline synchronized to native document scroll, accompanied by lightweight spring physics and directional SVG geometry.
- **Rendering Architecture**: Canvas 2D retained for the existing atmospheric fluid simulation; selective Three.js / React Three Fiber objects permitted where they materially elevate specific artifacts; all editorial prose kept in accessible semantic HTML/CSS.
- **Testing**: Vitest unit testing, Playwright multi-viewport visual and interaction smoke tests, and automated asset-clearance gates.

## Capabilities and Constraints

- **Single Master Timeline**: The parent historical timeline runs continuously from initial darkness to the terminal fork. The document remains the native scroll authority.
- **No Convergence**: After the terminal fork, facet strands diverge to independent destinations. Strands never reconverge or share a post-fork exit.
- **Data & Asset Governance**: All historical claims, pioneer portraits, and student officer information are subject to strict governance gates (`ACMW_CONTENT_LEDGER.md`). Gated assets (PION-07 Anita Borg, non-cleared officer photos) remain strictly excluded from public builds.
- **Zero Runtime Bloat**: We reject extraneous UI component libraries, heavy 3D canvases, or duplicate animation controllers.

## Brand Commitments (Obsidian Loom)

- **Personality**: Archival, authoritative, luminous, dignified.
- **Voice**: Measured, editorial, historically grounded, direct.
- **Core Visual Commitments**:
  - **Darkness-First Environment**: Pitch-black void (`#04070C`) illuminated solely by intentional living light.
  - **Living Luminous Thread**: Continuous multi-filament yarn path with subtle 3D weaving and a travelling golden spark.
  - **Physical Unfurling Exhibits**: Tactile obsidian exhibits where the historical artifact's form becomes the leading edge, unfurling along the thread with bespoke, historically grounded milestone choreography.
  - **Restrained Internal Illumination**: Light radiates from within the obsidian material and contact nodes; never unmotivated neon ambient wash.
  - **Restrained Fluid Atmosphere**: Subtle living fluid background dynamics that breathe life into the void without distracting from the editorial content.
  - **Strict Palette Restraint**: Warm gold focal light (`#FFD700`, `#F59E0B`), ACM-W Blue (`#1595D0`), Ocean Teal (`#278F9B`), Soft Pearl (`#F5F8FA`), and restrained ACM-W Pink accents (`#ED247A`).
  - **Absolute Bans**: No artificial cyan neon glow (distinguished from official Ocean Teal) or purple gradients, no generic floating card stacks, no glowing outer-glow border cards, no decorative marketing pills, no auto-advancing scroll hijackers, no path reconvergence.
