"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ThreadTimeline, EXHIBITION_MIN_VIEWPORT_WIDTH } from "../timeline/ThreadTimeline";
import { bindMosaicFormation, measuredFormationQuery, portraitMosaicQuery, terminalCameraLift, terminalMotion } from "../mosaic/formation";
import { prepareMosaicArrival } from "../mosaic/MosaicArrival";
import { LivingFluidAtmosphere } from "../atmosphere/LivingFluidAtmosphere";
import { AmbientOrbCanvas } from "../atmosphere/AmbientOrbCanvas";
import filmGrainTile from "../../assets/film-grain.webp";

const FILM_GRAIN_SRC =
  typeof filmGrainTile === "string" ? filmGrainTile : filmGrainTile.src;
import {
  calculateJourneyScrollRanges,
  clampJourneyProgress,
  getStationWindow,
  mapJourneyProgress,
  mapCameraWorldOffset,
  resolveChapterIndexAtProgress,
  JOURNEY_SCROLL_RESPONSE_SECONDS,
  JOURNEY_SCROLL_RESPONSE_EASE,
} from "../../state/journeyScroll";
import type { JourneyProgressRegistry } from "../../state/journeyScroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * Story-Driven Ambient Hue Pacing (Handbook Edition 01, Page 6)
 * Modulates the 4 ambient depth orbs across the story arc:
 * - Beat 1 (Ada Lovelace, 1843 / Genesis, historyProgress 0.0 -> 0.25): Ocean Teal & Soft Pearl depth pocket.
 * - Beat 2 (Apollo & Foundations, historyProgress 0.25 -> 0.65): Deep Oceanic ACM-W Blue (#1595D0) fluid radiance.
 * - Beat 3 (Distributed Networks & AI, historyProgress 0.65 -> 0.90): Dusty Rose (#C96C8E) human-centered warmth.
 * - Beat 4 (Terminal Fork Synthesis, historyProgress > 0.90 / forkProgress 0.0 -> 1.0): ACM-W Pink (#ED247A) confluence energy.
 */
export function computeAmbientHueWeights(
  historyProgress: number,
  forkProgress: number
): [number, number, number, number] {
  if (forkProgress > 0.02) {
    const fp = Math.min(1, Math.max(0, forkProgress));
    // Confluence bloom: orb4 peaks at 0.95, supported by harmonic ambient strands
    const o1 = 0.35 + 0.15 * (1 - fp);
    const o2 = 0.40 + 0.20 * fp;
    const o3 = 0.35 + 0.15 * fp;
    const o4 = 0.70 + 0.25 * fp;
    return [
      Number(o1.toFixed(3)),
      Number(o2.toFixed(3)),
      Number(o3.toFixed(3)),
      Number(o4.toFixed(3)),
    ];
  }

  const hp = Math.max(0, Math.min(1, historyProgress));
  // Beat 1: Genesis / Ada Lovelace (0.00 -> 0.25)
  const o1 = Math.max(0.20, Math.min(0.85, 0.85 - hp * 2.0));
  // Beat 2: Apollo & Computational Foundations (0.25 -> 0.65, peak ~0.45)
  const dist2 = Math.abs(hp - 0.45);
  const o2 = Math.max(0.20, Math.min(0.85, 0.85 - dist2 * 2.6));
  // Beat 3: Distributed Networks & AI (0.65 -> 0.90, peak ~0.78)
  const dist3 = Math.abs(hp - 0.78);
  const o3 = Math.max(0.20, Math.min(0.85, 0.85 - dist3 * 2.8));
  // Beat 4: Approaching the Fork Synthesis (> 0.70)
  const o4 = hp < 0.70 ? 0.20 : Math.min(0.85, 0.20 + (hp - 0.70) * 2.6);

  return [
    Number(o1.toFixed(3)),
    Number(o2.toFixed(3)),
    Number(o3.toFixed(3)),
    Number(o4.toFixed(3)),
  ];
}

/**
 * One native-scroll controller owns the whole visitor journey.
 *
 * Child components own their local GSAP animation details, but expose paused
 * timelines through JourneyProgressRegistry. This page maps document scroll to
 * a sequential history range followed by the pinned Mosaic formation.
 * There is intentionally no second ScrollTrigger and no numeric scrub catch-up.
 */
export function TimelinePage({ mosaic }: { mosaic: React.ReactNode }) {
  const router = useRouter();
  const pageRef = useRef<HTMLElement>(null);
  const ambientLayerRef = useRef<HTMLCanvasElement>(null);
  const ambientWeightsRef = useRef<[number, number, number, number]>([0.85, 0.2, 0.2, 0.2]);
  const ambientOpacityRef = useRef<number>(0);
  const progressRegistryRef = useRef<JourneyProgressRegistry>({
    history: null,
    fork: null,
    sync: null,
    historyMap: null,
  });
  const historyProgressRef = useRef<number>(0);
  const activeChapterIndexRef = useRef<number>(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [showAtmosphere, setShowAtmosphere] = useState(true);
  const formationStageRef = useRef<HTMLElement>(null);
  const formationRunwayRef = useRef<HTMLDivElement>(null);
  const startFormationRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      window.scrollTo({ top: window.history.state?.mosaicReturnY ?? 0, behavior: "instant" });
    }
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Pointer-responsive subtle ambient parallax (C-03)
  useEffect(() => {
    const ambientLayer = ambientLayerRef.current;
    if (!ambientLayer || prefersReducedMotion) return;

    const xTo = gsap.quickTo(ambientLayer, "x", {
      duration: 0.9,
      ease: "power2.out",
    });
    const yTo = gsap.quickTo(ambientLayer, "y", {
      duration: 0.9,
      ease: "power2.out",
    });

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const normX = (e.clientX / window.innerWidth - 0.5) * 2;
      const normY = (e.clientY / window.innerHeight - 0.5) * 2;
      xTo(normX * 42);
      yTo(normY * 28);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      xTo.tween.kill();
      yTo.tween.kill();
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    const page = pageRef.current;
    const historyStage = document.getElementById("thread-timeline");
    const forkStage = formationStageRef.current;
    const runway = formationRunwayRef.current;
    if (!page || !historyStage || !forkStage || !runway || prefersReducedMotion) return;
    const media = window.matchMedia(terminalMotion);
    const portraitMedia = window.matchMedia(portraitMosaicQuery);
    const measuredMedia = window.matchMedia(measuredFormationQuery);
    let measured = measuredMedia.matches;
    let portrait = portraitMedia.matches;
    let formation = bindMosaicFormation(forkStage, portrait);
    const terminalPath = () => historyStage.querySelector<SVGPathElement>("#parent-thread-path");
    let activeFormation = media.matches;
    let atmosphereActive = true;
    let playback: gsap.core.Timeline | null = null;
    let formationPlaybackProgress = 0;
    let lastCameraLift = 0;
    let releaseScrollInputs: (() => void) | undefined;
    const restoredCheckpoint = typeof window.history.state?.mosaicReturnY === "number";
    let lastHistorySetter: JourneyProgressRegistry["history"] = null;
    let lastHistoricalProgress = -1;
    let lastHistoricalCamera = -1;

    const registry = progressRegistryRef.current;
    const initialScrollY = window.scrollY;
    // This proxy follows native document scroll with a short visual response.
    // During the history it tracks native scroll. The formation supplies its
    // own position once playback starts.
    const renderedScrollPosition = { value: initialScrollY };
    page.dataset.scrollResponseMs = String(JOURNEY_SCROLL_RESPONSE_SECONDS * 1000);
    const initialHistoryRect = historyStage.getBoundingClientRect();
    const initialForkRect = forkStage.getBoundingClientRect();
    let ranges = calculateJourneyScrollRanges(
      { top: initialHistoryRect.top, height: initialHistoryRect.height },
      { top: initialForkRect.top, height: initialForkRect.height },
      window.innerHeight,
      initialScrollY,
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
      activeFormation ? runway.offsetHeight : undefined,
    );
    let refreshFrame = 0;

    const measureRanges = (scrollY: number) => {
      const historyRect = historyStage.getBoundingClientRect();
      const forkRect = forkStage.getBoundingClientRect();
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      ranges = calculateJourneyScrollRanges(
        { top: historyRect.top, height: historyRect.height },
        { top: forkRect.top, height: forkRect.height },
        window.innerHeight,
        scrollY,
        maxScroll,
        activeFormation ? runway.offsetHeight : undefined,
      );
      page.dataset.formationStart = String(ranges.forkStart);
      page.dataset.formationEnd = String(ranges.forkEnd);
      if (registry.chapters?.length) {
        page.dataset.stationFocusOffsets = JSON.stringify(
          registry.chapters.filter((chapter) => chapter.id.startsWith("PION-")).map((chapter) => {
            const toScrollY = (progress: number) =>
              ranges.historyStart + progress * (ranges.historyEnd - ranges.historyStart);
            const { approach, attach, ready, focus, departure, closeEnd, release } = getStationWindow(chapter);
            return {
              id: chapter.id, y: toScrollY(focus), approach: toScrollY(approach),
              attach: toScrollY(attach), ready: toScrollY(ready), departure: toScrollY(departure),
              closeEnd: toScrollY(closeEnd), release: toScrollY(release),
            };
          })
        );
      }
      if (activeFormation) {
        formation.measure(
          measured && playback ? terminalPath() ?? undefined : undefined,
          lastCameraLift,
        );
      }
    };

    const isTouchOrMobile =
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches ||
        window.matchMedia("(hover: none)").matches ||
        window.innerWidth < EXHIBITION_MIN_VIEWPORT_WIDTH);

    const applyProgress = (scrollY: number) => {
      const nativeHistoryProgress = clampJourneyProgress(
        scrollY,
        ranges.historyStart,
        ranges.historyEnd
      );
      const rawHistoryProgress = mapJourneyProgress(
        nativeHistoryProgress,
        registry.historyMap
      );
      const cameraOffsetPx = mapCameraWorldOffset(
        nativeHistoryProgress,
        registry.historyMap,
        Math.max(0, ranges.historyEnd - ranges.historyStart)
      );
      const historyProgress = rawHistoryProgress;
      const forkProgress = clampJourneyProgress(
        activeFormation && !playback ? ranges.forkStart : scrollY,
        ranges.forkStart,
        ranges.forkEnd
      );

      lastCameraLift = activeFormation ? terminalCameraLift(forkProgress, window.innerHeight, portrait) : 0;
      const historicalCamera = cameraOffsetPx + lastCameraLift;
      if (registry.history !== lastHistorySetter || historyProgress !== lastHistoricalProgress || historicalCamera !== lastHistoricalCamera) {
        registry.history?.(historyProgress, historicalCamera, nativeHistoryProgress);
        lastHistorySetter = registry.history;
        lastHistoricalProgress = historyProgress;
        lastHistoricalCamera = historicalCamera;
      }
      historyProgressRef.current = historyProgress;

      const chapters = registry.chapters;
      const inForkNow = forkProgress > 0;
      if (activeFormation) {
        formation.render(forkProgress);
        forkStage.setAttribute("data-ready", "");
        page.toggleAttribute("data-formation-active", inForkNow);
        page.toggleAttribute("data-formation-settled", forkProgress >= .94);
        if ((forkProgress < .34) !== atmosphereActive) {
          atmosphereActive = !atmosphereActive;
          setShowAtmosphere(atmosphereActive);
        }
      }
      if (inForkNow) {
        activeChapterIndexRef.current = chapters ? chapters.length - 1 : 7;
        page.dataset.activeChapter = "formation";
      } else {
        const chIdx = resolveChapterIndexAtProgress(nativeHistoryProgress, chapters);
        activeChapterIndexRef.current = chIdx;
        page.dataset.activeChapter = chapters?.[chIdx]?.id ?? "opening";
      }

      if (!prefersReducedMotion) {
        const atmoFade = Math.min(1, Math.max(0, (historyProgress - 0.004) / 0.045));
        ambientOpacityRef.current = 0.4 * atmoFade;
        ambientWeightsRef.current = computeAmbientHueWeights(historyProgress, forkProgress);
      } else {
        ambientOpacityRef.current = 0.4;
      }

      // Exposed only as lightweight telemetry for the browser acceptance suite.
      page.dataset.historyProgress = historyProgress.toFixed(4);
      page.dataset.formationProgress = (activeFormation ? forkProgress : 1).toFixed(4);
      page.dataset.renderedScrollY = scrollY.toFixed(2);
    };

    measureRanges(initialScrollY);
    applyProgress(initialScrollY);

    // On touch devices, direct tracking prevents sticky/draggy scroll latency,
    // while desktop viewports retain the smooth visual easing tail.
    const scrollResponseDuration = isTouchOrMobile
      ? 0.02
      : 0.36;

    // quickTo reuses one tween while scroll updates retarget it.
    const easeStoryProgressToScroll = gsap.quickTo(
      renderedScrollPosition,
      "value",
      {
        duration: scrollResponseDuration,
        ease: isTouchOrMobile ? JOURNEY_SCROLL_RESPONSE_EASE : "power2.out",
        onUpdate: () => {
          applyProgress(renderedScrollPosition.value);
          if (activeFormation && window.scrollY >= ranges.forkStart - 0.5 &&
              renderedScrollPosition.value >= ranges.forkStart - 0.5) {
            playFormation(false);
          }
        },
      }
    );

    const playFormation = (skipped: boolean) => {
      if (!activeFormation || playback) return;
      easeStoryProgressToScroll.tween.pause();
      router.prefetch("/home");
      const lastPioneer = registry.chapters?.at(-2);
      const returnY = !skipped && lastPioneer
        ? ranges.historyStart + lastPioneer.nativeFocusCenter * (ranges.historyEnd - ranges.historyStart)
        : Math.min(window.scrollY, ranges.forkStart - 1);
      window.history.replaceState({ ...window.history.state, mosaicReturnY: returnY }, "");
      page.setAttribute("data-formation-playing", "");

      // The existing camera and sticky composition still use document
      // coordinates. GSAP supplies those coordinates once playback takes over.
      const preventScroll = (event: Event) => event.preventDefault();
      const preventScrollKeys = (event: KeyboardEvent) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key) ||
          (event.key === " " && !(event.target instanceof Element && event.target.closest("a, button")))) {
          event.preventDefault();
        }
      };
      window.addEventListener("wheel", preventScroll, { passive: false });
      window.addEventListener("touchmove", preventScroll, { passive: false });
      window.addEventListener("keydown", preventScrollKeys);
      releaseScrollInputs = () => {
        window.removeEventListener("wheel", preventScroll);
        window.removeEventListener("touchmove", preventScroll);
        window.removeEventListener("keydown", preventScrollKeys);
        page.removeAttribute("data-formation-playing");
      };

      const show = (y: number) => {
        window.scrollTo({ top: Math.round(y), behavior: "instant" });
        renderedScrollPosition.value = y;
        applyProgress(y);
      };
      const weave = { progress: 0 };
      playback = gsap.timeline({
        paused: true,
        onComplete: () => {
          // Keep the final frame mounted while Next commits the prefetched page.
          if (!measured) releaseScrollInputs?.();
          prepareMosaicArrival();
          router.push("/home", { scroll: false });
        },
      });
      show(ranges.forkStart);
      if (measured) formation.measure(terminalPath() ?? undefined);
      playback.to(weave, {
        progress: 1, duration: measured ? 5.1 : 6.75, ease: "none",
        onUpdate: () => {
          const y = ranges.forkStart + (ranges.forkEnd - ranges.forkStart) * weave.progress;
          // Keep the sticky receiver at the takeover position. Only
          // the artwork and timeline camera advance during automatic playback.
          formationPlaybackProgress = weave.progress;
          if (measured) {
            applyProgress(y);
          } else show(y);
        },
      });
      playback.play();
    };
    startFormationRef.current = () => playFormation(true);

    const targetRenderedScroll = (rawTargetY: number) => {
      if (playback) {
        if (measured && playback.progress() < 1 && window.location.pathname === "/" &&
            Math.abs(rawTargetY - ranges.forkStart) > 1) {
          window.scrollTo({ top: Math.round(ranges.forkStart), behavior: "instant" });
        }
        return;
      }
      const targetY = activeFormation ? Math.min(rawTargetY, ranges.forkStart) : rawTargetY;
      if (!isTouchOrMobile && easeStoryProgressToScroll.tween) {
        const delta = Math.abs(targetY - renderedScrollPosition.value);
        const nextDuration =
          delta > 220
            ? Math.min(0.48, Math.max(scrollResponseDuration, delta / 2000))
            : scrollResponseDuration;
        easeStoryProgressToScroll.tween.duration(nextDuration);
      }
      easeStoryProgressToScroll(targetY);
    };

    const syncCurrentPosition = (scrollY = window.scrollY) => {
      measureRanges(scrollY);
      if (measured && playback) {
        targetRenderedScroll(scrollY);
        applyProgress(ranges.forkStart + (ranges.forkEnd - ranges.forkStart) * formationPlaybackProgress);
        return;
      }
      if (Math.abs(renderedScrollPosition.value - scrollY) < 0.5) {
        applyProgress(scrollY);
      } else {
        targetRenderedScroll(scrollY);
      }
    };

    const masterTrigger = ScrollTrigger.create({
      id: "acmw-master-journey",
      trigger: page,
      start: "top top",
      // Use the browser's real document scroll range as the trigger end.
      end: () => "+=" + Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      ),
      invalidateOnRefresh: true,
      onRefresh: (self) => {
        page.dataset.masterTriggerEnd = String(self.end);
        page.dataset.documentMaxScroll = String(
          Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
        );
        syncCurrentPosition(self.scroll());
      },
      onUpdate: (self) => {
        targetRenderedScroll(self.scroll());
      },
    });
    page.dataset.masterTriggerEnd = String(masterTrigger.end);
    page.dataset.documentMaxScroll = String(
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    );

    let restoreFrame = 0;
    if (restoredCheckpoint) {
      const returnY = window.history.state.mosaicReturnY;
      restoreFrame = window.requestAnimationFrame(() => {
        if (window.location.pathname === "/" && !playback) {
          window.scrollTo({ top: returnY, behavior: "instant" });
          syncCurrentPosition();
        }
      });
    }
    const updateMotionMode = () => {
      const geometryChanged = portrait !== portraitMedia.matches;
      activeFormation = media.matches;
      measured = measuredMedia.matches;
      if (playback && !activeFormation) {
        playback.kill();
        releaseScrollInputs?.();
        prepareMosaicArrival();
        router.push("/home", { scroll: false });
        return;
      }
      if (geometryChanged) {
        formation.finish();
        portrait = portraitMedia.matches;
        formation = bindMosaicFormation(forkStage, portrait);
      }
      if (!activeFormation) {
        formation.finish();
        page.removeAttribute("data-formation-active");
        page.removeAttribute("data-formation-settled");
        atmosphereActive = true;
        setShowAtmosphere(true);
      }
      syncCurrentPosition();
    };
    media.addEventListener("change", updateMotionMode);
    measuredMedia.addEventListener("change", updateMotionMode);
    portraitMedia.addEventListener("change", updateMotionMode);
    registry.sync = syncCurrentPosition;
    syncCurrentPosition();

    // Stage heights are responsive. Re-measure their document ranges whenever
    // typography, viewport width or responsive composition changes.
    const resizeObserver = new ResizeObserver(() => {
      if (refreshFrame) return;
      refreshFrame = window.requestAnimationFrame(() => {
        refreshFrame = 0;
        ScrollTrigger.refresh();
      });
    });
    resizeObserver.observe(page);
    resizeObserver.observe(historyStage);
    resizeObserver.observe(forkStage);
    // The total document range can change independently of the individual
    // stage boxes (font swaps, root/body sizing). Keep the master end aligned.
    resizeObserver.observe(document.documentElement);
    resizeObserver.observe(document.body);

    return () => {
      resizeObserver.disconnect();
      media.removeEventListener("change", updateMotionMode);
      measuredMedia.removeEventListener("change", updateMotionMode);
      portraitMedia.removeEventListener("change", updateMotionMode);
      playback?.kill();
      releaseScrollInputs?.();
      startFormationRef.current = null;
      formation.finish();
      if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
      window.cancelAnimationFrame(restoreFrame);
      if (registry.sync === syncCurrentPosition) {
        registry.sync = null;
      }
      easeStoryProgressToScroll.tween.kill();
      masterTrigger.kill();
    };
  }, [prefersReducedMotion, router]);

  const handleSkipToFormation = () => startFormationRef.current?.();

  return (
    <main
      id="main-content"
      ref={pageRef}
      data-testid="journey-page"
      data-history-progress="0"
      data-formation-progress="0"
      className="mosaic-journey relative w-full text-[#F5F8FA] min-h-screen"
      style={{
        background:
          "linear-gradient(in oklab, #04070C 0%, #060B12 20%, #080E18 50%, #0B131D 80%, #060A10 100%)",
      }}
    >
      {/* Pre-Baked Archival Film Grain Tile Overlay (Eliminates Runtime feTurbulence Rasterization) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[1] opacity-[0.032] mix-blend-screen"
        style={{
          backgroundImage: `url("${FILM_GRAIN_SRC}")`,
          backgroundRepeat: "repeat",
          backgroundSize: "512px 512px",
        }}
      />

      {/* Unified Full-Page Living Atmosphere (C-01, C-03, C-07, C-08) */}
      {showAtmosphere && <div
        data-testid="timeline-living-atmosphere"
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      >
        {/* Dynamic Fluid Air Pockets Physics Simulation (Collision, Coalescence, Mitosis Budding) */}
        <LivingFluidAtmosphere
          prefersReducedMotion={prefersReducedMotion}
          historyProgressRef={historyProgressRef}
        />

        {/* Consolidated Ambient Depth Orbs Layer (starts pure void black at scrollY = 0, fades in on scroll) */}
        <AmbientOrbCanvas
          prefersReducedMotion={prefersReducedMotion}
          weightsRef={ambientWeightsRef}
          layerOpacityRef={ambientOpacityRef}
          canvasRef={ambientLayerRef}
        />
      </div>}

      {/* Top-Level Direct Skip Navigation Controls */}
      <nav
        aria-label="Quick journey navigation"
        className="journey-quick-nav fixed top-4 right-4 z-40 pointer-events-auto flex items-center gap-2"
      >
        {!prefersReducedMotion && (
          <button
            type="button"
            data-testid="skip-to-formation-button"
            onClick={handleSkipToFormation}
            className="journey-shortcut journey-formation-skip"
          >
            Skip to Formation →
          </button>
        )}
        <Link
          href="/home"
          data-testid="skip-to-mosaic-button"
          className="journey-shortcut journey-shortcut-mosaic"
        >
          Living Mosaic →
        </Link>
      </nav>

      {/* Both visual stages share one page-level native-scroll progress controller. */}
      <ThreadTimeline
        journeyProgressRef={progressRegistryRef}
        historyProgressRef={historyProgressRef}
      />

      <section ref={formationStageRef} className="mosaic-formation" aria-label="The Weaving of the Living Mosaic"
        data-testid="mosaic-formation">
        <div className="formation-home">{mosaic}</div>
        <div ref={formationRunwayRef} className="formation-runway" aria-hidden="true" />
      </section>
    </main>
  );
};
