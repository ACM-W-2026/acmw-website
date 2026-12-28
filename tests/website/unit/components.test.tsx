import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { ThreadTimeline, EXHIBITION_MIN_VIEWPORT_WIDTH } from "@/components/timeline/ThreadTimeline";
import { MilestoneThematicSymbol } from "@/components/timeline/MilestoneThematicSymbols";
import { LivingMosaic } from "@/components/mosaic/LivingMosaic";
import { ObsidianExhibit, getPioneerTheme } from "@/components/exhibit/ObsidianExhibit";
import { APPROVED_HISTORICAL_MILESTONES, HISTORICAL_MILESTONES } from "@/data/historicalMilestones";

describe("Component Rendering & Visual Hierarchy Suite", () => {
  it("renders MilestoneThematicSymbol with id, className, color, and style", () => {
    const html04 = renderToStaticMarkup(
      <MilestoneThematicSymbol
        id="PION-04"
        className="w-12 h-12"
        color="#278F9B"
        style={{ transform: "scale(1)" }}
      />
    );
    expect(html04).toContain('data-testid="thematic-symbol-pion-04"');
    expect(html04).toContain('stroke="#278F9B"');
    expect(html04).toContain('class="w-12 h-12"');

    const html05 = renderToStaticMarkup(
      <MilestoneThematicSymbol
        id="PION-05"
        className="w-10 h-10"
        color="#1595D0"
      />
    );
    expect(html05).toContain('data-testid="thematic-symbol-pion-05"');
    expect(html05).toContain('stroke="#1595D0"');

    const html06 = renderToStaticMarkup(
      <MilestoneThematicSymbol
        id="PION-06"
        className="w-8 h-8"
        color="#C96C8E"
      />
    );
    expect(html06).toContain('data-testid="thematic-symbol-pion-06"');
    expect(html06).toContain('stroke="#C96C8E"');
  });

  it("renders ThreadTimeline with non-image fallback emblems for PION-04, PION-05, and PION-06", () => {
    const html = renderToStaticMarkup(
      <ThreadTimeline
        journeyProgressRef={{ current: { history: null, fork: null, sync: null, historyMap: null } }}
      />
    );
    // Verified non-image fallback emblems are rendered
    expect(html).toContain('data-testid="thematic-symbol-pion-04"');
    expect(html).toContain('data-testid="thematic-symbol-pion-05"');
    expect(html).toContain('data-testid="thematic-symbol-pion-06"');

    // Dual-stroke halo without rasterized glow filter
    expect(html).toContain('id="timeline-light-strobe-halo"');
    expect(html).toContain('id="timeline-light-strobe-pulse"');
    expect(html).not.toContain('filter="url(#timelineStrobeGlow)"');

    // Initial cream-gold travelling spark
    expect(html).toContain('data-testid="travelling-golden-bead"');
  });

  it("uses the six approved region clips in the forming and standalone Mosaic", () => {
    const forming = renderToStaticMarkup(<LivingMosaic forming />);
    const staticMosaic = renderToStaticMarkup(<LivingMosaic />);
    const clips = /<clipPath id="(?:embedded-)?(?:portrait-)?mosaic-clip-[^"]+"><path d="[^"]+"><\/path><\/clipPath>/g;
    expect(forming.match(clips)).toHaveLength(12);
    expect(forming.match(clips)?.map((clip) => clip.replace('id="embedded-', 'id="'))).toEqual(staticMosaic.match(clips));
    expect(forming.match(/data-weave-start=/g)).toHaveLength(24);
    expect(staticMosaic).not.toContain("data-weave-start=");
  });

  it("renders six clipped organic regions with only five public destination links", () => {
    const html = renderToStaticMarkup(<LivingMosaic />);
    expect(html).toContain('viewBox="0 0 1280 650"');
    const regions = ["about", "editorial", "events", "projects", "cspathshala", "team"];
    expect(html.match(/data-testid="(?:portrait-)?mosaic-region-/g)).toHaveLength(regions.length * 2);
    for (const region of regions) {
      expect(html).toContain(`id="mosaic-clip-${region}"`);
      expect(html).toContain(`id="portrait-mosaic-clip-${region}"`);
    }
    expect(html).toContain('aria-label="CSpathshala, in development" aria-disabled="true"');
    expect(html).toContain('id="mosaic-weave"');
    expect(html).not.toMatch(/href="\/(?:outreach|join-us)"/);
  });

  it("provides native Mosaic links and visible focus geometry", () => {
    const mosaicHtml = renderToStaticMarkup(<LivingMosaic />);
    expect(mosaicHtml).toMatch(/<a[^>]*aria-label="About ACM-W"[^>]*href="\/about"/);
    expect(mosaicHtml.match(/living-mosaic-focus-ring/g)).toHaveLength(10);
  });

  it("verifies strict brand palette compliance across rendered output", () => {
    const mosaicHtml = renderToStaticMarkup(
      <LivingMosaic forming />
    );
    const timelineHtml = renderToStaticMarkup(
      <ThreadTimeline
        journeyProgressRef={{ current: { history: null, fork: null, sync: null, historyMap: null } }}
      />
    );
    const allHtml = [mosaicHtml, timelineHtml].join(" ").toLowerCase();

    const prohibitedHexes = [
      "#a855f7", "#c084fc", "#9333ea", "#7c3aed", "#6b21a8", "#581c87",
      "#800080", "#ff00ff", "#ee82ee", "#da70d6", "#ba55d3", "#9932cc",
      "#9400d3", "#8a2be2"
    ];

    for (const hex of prohibitedHexes) {
      expect(
        allHtml.includes(hex),
        `PALETTE VIOLATION: Prohibited color token "${hex}" found in rendered component HTML!`
      ).toBe(false);
    }
  });

  it("renders ObsidianExhibit in initial deterministic closed state for Ada Lovelace", () => {
    const ada = HISTORICAL_MILESTONES[0];
    const html = renderToStaticMarkup(
      <ObsidianExhibit
        milestone={ada}
        progress={0}
        variant="spatial-artifact"
        layoutMode="monument-only"
      />
    );

    // Initial closed SSR state includes closed-init class
    expect(html).toContain("obsidian-closed-init");
    // Contains Ada's historical title and role
    expect(html).toContain("Ada Lovelace");
    // Vector analytical engine artifact hopper present
    expect(html).toContain("ada-brass-gear");
    // Verified accessible region label
    expect(html).toContain('role="region"');
    // Suppresses duplicate portrait card and fake center thread line in monument-only mode
    expect(html).not.toContain("PRIMARY ARCHIVE:");
    expect(html).not.toContain("M 4,20 C 16,20");
  });

  it("verifies static SSR concealment of SVG frame traces in ThreadTimeline", () => {
    const html = renderToStaticMarkup(
      <ThreadTimeline
        journeyProgressRef={{ current: { history: null, fork: null, sync: null, historyMap: null } }}
      />
    );

    // Frame trace must have strokeOpacity 0 on SSR to prevent reload FOUC
    expect(html).toContain('id="frame-trace-PION-01"');
    expect(html).toContain('stroke-opacity="0"');
    expect(html).not.toContain('id="frame-trace-PION-01" stroke-opacity="0.22"');
  });

  it("synchronizes ObsidianExhibit theme accents with canonical milestone thread colors", () => {
    for (const milestone of APPROVED_HISTORICAL_MILESTONES) {
      const theme = getPioneerTheme(milestone.id, milestone.accentColor);
      expect(theme.accentColor).toBe(milestone.accentColor);
    }
    const feifeiTheme = getPioneerTheme("PION-06");
    expect(feifeiTheme.accentColor).toBe("#ED247A");
    expect(feifeiTheme.goldTrim).toBe("#ED247A");
  });

  it("enforces exclusive timeline animation ownership when ObsidianExhibit renders inside ThreadTimeline", () => {
    const ada = HISTORICAL_MILESTONES[0];
    const timelineOwnedHtml = renderToStaticMarkup(
      <ObsidianExhibit
        milestone={ada}
        progress={0}
        interactive={false}
        variant="spatial-artifact"
        layoutMode="monument-only"
      />
    );
    expect(timelineOwnedHtml).toContain('data-exhibit-ownership="timeline"');
    expect(timelineOwnedHtml).toContain('data-exhibit-state="closed"');
    expect(timelineOwnedHtml).not.toContain('tabindex="0"');

    const threadHtml = renderToStaticMarkup(
      <ThreadTimeline
        journeyProgressRef={{ current: { history: null, fork: null, sync: null, historyMap: null } }}
      />
    );
    expect(threadHtml).toContain('data-exhibit-ownership="timeline"');
    expect(threadHtml).not.toContain('data-exhibit-ownership="interactive"');
  });

  it("enforces unified 1024px breakpoint source of truth and removes undefined cardTraceGlow filter", () => {
    expect(EXHIBITION_MIN_VIEWPORT_WIDTH).toBe(1024);

    const html = renderToStaticMarkup(
      <ThreadTimeline
        journeyProgressRef={{ current: { history: null, fork: null, sync: null, historyMap: null } }}
      />
    );

    expect(html).toContain('min-[1024px]:block');
    expect(html).toContain('data-testid="mobile-milestone-lane" class="absolute inset-0 min-[1024px]:hidden');
    expect(html).not.toContain('min-[1200px]:block');
    expect(html).not.toContain('min-[1200px]:hidden');
    expect(html).not.toContain('cardTraceGlow');
  });

  it("applies compact exhibition class and scaled artifact footprint only when compactFactor > 0", () => {
    const ada = HISTORICAL_MILESTONES[0];
    const normalHtml = renderToStaticMarkup(
      <ObsidianExhibit
        milestone={ada}
        progress={0}
        interactive={false}
        variant="spatial-artifact"
        layoutMode="monument-only"
      />
    );
    expect(normalHtml).not.toContain("obsidian-monument-compact");
    expect(normalHtml).not.toContain("--obs-c");

    const compactHtml = renderToStaticMarkup(
      <ObsidianExhibit
        milestone={ada}
        progress={0}
        interactive={false}
        variant="spatial-artifact"
        layoutMode="monument-only"
        compactFactor={1}
        artifactScale={0.9}
      />
    );
    expect(compactHtml).toContain("obsidian-monument-compact");
    expect(compactHtml).toContain("--obs-c:1.000");
    expect(compactHtml).toContain("height:468px");
  });
});
