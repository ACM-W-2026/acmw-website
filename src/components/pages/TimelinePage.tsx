"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ThreadTimeline, EXHIBITION_MIN_VIEWPORT_WIDTH } from "../timeline/ThreadTimeline";
import { bindMosaicFormation, terminalCameraLift, terminalMotion } from "../mosaic/formation";
import { prepareMosaicArrival } from "../mosaic/MosaicArrival";
import { LivingFluidAtmosphere } from "../atmosphere/LivingFluidAtmosphere";
import { AmbientOrbCanvas } from "../atmosphere/AmbientOrbCanvas";
import filmGrainTile from "../../assets/film-grain.webp";

const FILM_GRAIN_SRC =
  typeof filmGrainTile === "string" ? filmGrainTile : filmGrainTile.src;
import {
  calculateJourneyScrollRanges,
  clampJourneyProgress,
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
    const formation = bindMosaicFormation(forkStage);
    const media = window.matchMedia(terminalMotion);
    let activeFormation = media.matches;
    let atmosphereActive = true;
    let playback: gsap.core.Timeline | null = null;
    let leadTimer: number | undefined;
    let releaseScrollInputs: (() => void) | undefined;
    const restoredCheckpoint = typeof window.history.state?.mosaicReturnY === "number";
    let awaitingReplay = restoredCheckpoint;
    let lastHistorySetter: JourneyProgressRegistry["history"] = null;
    let lastHistoricalProgress = -1;
    let lastHistoricalCamera = -1;

    const registry = progressRegistryRef.current;
    const initialScrollY = window.scrollY;
    // This proxy follows native document scroll with a short visual response.
    // During the history it tracks native scroll. The formation supplies its
    // own position once playback starts.
    const renderedScrollPosition = { value: initialScrollY };
    const MAX_CHECKPOINT_DROP_PX = 520;
    const CHECKPOINT_LINEAR_RUNWAY = 600;
    const CHECKPOINT_SOFT_CUSHION = 160;
    const completedCheckpoints = new Set<string>();
    const lockedDropsCss: Record<string, number> = {};
    let activeCheckpointId: string | null = null;
    let checkpointHoldY = 0;
    let checkpointStartWorldOffset = 0;
    let checkpointSafetyTimer: number | null = null;
    let scrollLagOffset = 0;
    let lastRawTargetForLag = initialScrollY;
    let lastCheckpointTipDelta = 0;
    let tipBlendDelta = 0;
    let tipBlendStartY = 0;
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
      if (activeFormation) formation.measure();
    };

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
      let historyProgress = rawHistoryProgress;
      const historySpan = Math.max(1, ranges.historyEnd - ranges.historyStart);
      if (activeCheckpointId !== null) {
        const scrollWorldDelta = Math.max(0, cameraOffsetPx - checkpointStartWorldOffset);
        const dropCssPx = Math.min(MAX_CHECKPOINT_DROP_PX, scrollWorldDelta * 1.16);
        lockedDropsCss[activeCheckpointId] = dropCssPx;
        const tipCap = registry.setStationDisplacement?.(activeCheckpointId, dropCssPx);
        if (typeof tipCap === "number") {
          lastCheckpointTipDelta = tipCap - rawHistoryProgress;
          historyProgress = tipCap;
        }
      } else {
        if (Math.abs(tipBlendDelta) > 0.0001) {
          const blendFrac = Math.max(0, Math.min(1, 1 - (scrollY - tipBlendStartY) / 280));
          historyProgress = Math.max(0, Math.min(1, rawHistoryProgress + tipBlendDelta * blendFrac));
          if (blendFrac <= 0) tipBlendDelta = 0;
        }
        if (registry.chapters) {
          // Smoothly retract any completed/aborted station's displacement back to canonical origin when scrolling above it
          for (const ch of registry.chapters) {
            const lockedDrop = lockedDropsCss[ch.id];
            if (!lockedDrop) continue;
            const chY = ranges.historyStart + ch.nativeFocusCenter * historySpan;
            if (scrollY < chY + 60) {
              const t = Math.max(0, Math.min(1, (scrollY - (chY - 380)) / 440));
              const reverseFrac = t * t * (3 - 2 * t);
              registry.setStationDisplacement?.(ch.id, lockedDrop * reverseFrac);
              if (reverseFrac <= 0) delete lockedDropsCss[ch.id];
            }
          }
        }
      }
      const forkProgress = clampJourneyProgress(
        activeFormation && !playback ? ranges.forkStart : scrollY,
        ranges.forkStart,
        ranges.forkEnd
      );

      const historicalCamera = cameraOffsetPx + (activeFormation ? terminalCameraLift(forkProgress, window.innerHeight) : 0);
      if (registry.history !== lastHistorySetter || historyProgress !== lastHistoricalProgress || historicalCamera !== lastHistoricalCamera) {
        registry.history?.(historyProgress, historicalCamera);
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
    const isTouchOrMobile =
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches ||
        window.matchMedia("(hover: none)").matches ||
        window.innerWidth < EXHIBITION_MIN_VIEWPORT_WIDTH);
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
        onUpdate: () => applyProgress(renderedScrollPosition.value),
      }
    );

    const clearCheckpointLock = (preservePosition = false) => {
      if (checkpointSafetyTimer !== null) {
        window.clearTimeout(checkpointSafetyTimer);
        checkpointSafetyTimer = null;
      }
      if (activeCheckpointId) {
        completedCheckpoints.add(activeCheckpointId);
        activeCheckpointId = null;
      }
      if (preservePosition) {
        scrollLagOffset = Math.max(0, window.scrollY - renderedScrollPosition.value);
        lastRawTargetForLag = window.scrollY;
        tipBlendDelta = lastCheckpointTipDelta;
        tipBlendStartY = renderedScrollPosition.value;
        lastCheckpointTipDelta = 0;
      } else {
        scrollLagOffset = 0;
        tipBlendDelta = 0;
        lastCheckpointTipDelta = 0;
      }
    };

    const resolveCheckpointTarget = (rawTargetY: number): number => {
      const chapters = registry.chapters;
      const historySpan = Math.max(1, ranges.historyEnd - ranges.historyStart);
      const stepDelta = rawTargetY - lastRawTargetForLag;
      lastRawTargetForLag = rawTargetY;

      if (Math.abs(stepDelta) > 1400) {
        scrollLagOffset = 0;
        tipBlendDelta = 0;
      } else if (scrollLagOffset > 0 && activeCheckpointId === null) {
        if (stepDelta > 0) {
          scrollLagOffset = Math.max(0, scrollLagOffset - stepDelta * 0.45);
        } else if (stepDelta < 0) {
          scrollLagOffset = Math.max(0, scrollLagOffset + stepDelta * 0.65);
        }
        // Zero out any remaining lag by ranges.historyEnd so Terminal Fork activates immediately with zero delay
        scrollLagOffset = Math.min(scrollLagOffset, Math.max(0, ranges.historyEnd - rawTargetY));
      }

      const effectiveTargetY = Math.max(0, rawTargetY - scrollLagOffset);

      if (chapters) {
        for (const ch of chapters) {
          if (!ch.id.startsWith("PION-")) continue;
          const chY = ranges.historyStart + ch.nativeFocusCenter * historySpan;
          if (effectiveTargetY < chY - 10 && activeCheckpointId !== ch.id) {
            completedCheckpoints.delete(ch.id);
          }
        }
      }

      if (isTouchOrMobile || !chapters?.length) return effectiveTargetY;

      const softCushionedTarget = (targetY: number, startY: number) => {
        const passthrough = Math.max(0, targetY - startY);
        if (passthrough <= CHECKPOINT_LINEAR_RUNWAY) {
          return startY + passthrough;
        }
        const excess = passthrough - CHECKPOINT_LINEAR_RUNWAY;
        return startY + CHECKPOINT_LINEAR_RUNWAY + CHECKPOINT_SOFT_CUSHION * (1 - Math.exp(-excess / 260));
      };

      if (activeCheckpointId !== null) {
        // Yield on reverse scroll upward or huge single-action programmatic jump (>3200px)
        if (effectiveTargetY < checkpointHoldY - 96 || effectiveTargetY > checkpointHoldY + 3200) {
          if (checkpointSafetyTimer !== null) {
            window.clearTimeout(checkpointSafetyTimer);
            checkpointSafetyTimer = null;
          }
          if (effectiveTargetY > checkpointHoldY + 3200) {
            clearCheckpointLock(false);
          } else {
            // Leave lockedDropsCss intact so applyProgress retracts smoothly instead of snapping in 1 frame
            activeCheckpointId = null;
            tipBlendDelta = 0;
          }
          return effectiveTargetY;
        }
        return softCushionedTarget(effectiveTargetY, checkpointHoldY);
      }

      for (const ch of chapters) {
        if (!ch.id.startsWith("PION-") || completedCheckpoints.has(ch.id)) continue;
        const checkpointY = ranges.historyStart + ch.nativeFocusCenter * historySpan;
        // Skip checkpoint if caller jumped far past it (e.g., scrollbar drag or programmatic scrollTo bottom)
        if (effectiveTargetY - checkpointY > 1400) {
          completedCheckpoints.add(ch.id);
          continue;
        }
        if (stepDelta > 0 && renderedScrollPosition.value <= checkpointY + 260 && effectiveTargetY >= checkpointY) {
          activeCheckpointId = ch.id;
          checkpointHoldY = checkpointY;
          checkpointStartWorldOffset = mapCameraWorldOffset(
            clampJourneyProgress(checkpointY, ranges.historyStart, ranges.historyEnd),
            registry.historyMap,
            historySpan
          );
          checkpointSafetyTimer = window.setTimeout(() => {
            if (activeCheckpointId === ch.id) {
              clearCheckpointLock(true);
            }
          }, 2200);
          return softCushionedTarget(effectiveTargetY, checkpointHoldY);
        }
      }

      return effectiveTargetY;
    };

    const clearLeadTimer = () => {
      window.clearTimeout(leadTimer);
      leadTimer = undefined;
    };

    const playFormation = (skipLead: boolean) => {
      if (!activeFormation || playback) return;
      clearLeadTimer();
      clearCheckpointLock();
      easeStoryProgressToScroll.tween.pause();
      router.prefetch("/home");
      const returnY = Math.min(window.scrollY, ranges.forkStart - 1);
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
      const lead = { progress: 0 };
      const weave = { progress: 0 };
      const origin = Math.min(renderedScrollPosition.value, ranges.forkStart);
      playback = gsap.timeline({
        paused: true,
        onComplete: () => {
          // Keep the final frame mounted while Next commits the prefetched page.
          releaseScrollInputs?.();
          prepareMosaicArrival();
          router.push("/home", { scroll: false });
        },
      });
      if (!skipLead && origin < ranges.forkStart - 1) {
        playback.to(lead, {
          progress: 1, duration: 2.15, ease: "power1.inOut",
          onUpdate: () => show(origin + (ranges.forkStart - origin) * lead.progress),
        });
      } else {
        show(ranges.forkStart);
      }
      playback.to(weave, {
        progress: 1, duration: 8.8, ease: "none",
        onUpdate: () => show(ranges.forkStart + (ranges.forkEnd - ranges.forkStart) * weave.progress),
      });
      playback.play();
    };
    startFormationRef.current = () => playFormation(true);

    const targetRenderedScroll = (rawTargetY: number, fromCheckpointRelease = false) => {
      if (playback) return;
      if (activeFormation && rawTargetY >= ranges.forkStart) {
        playFormation(true);
        return;
      }
      const checkpoint = registry.chapters?.find(({ id }) => id === "PION-06");
      if (checkpoint && rawTargetY < ranges.historyStart + checkpoint.nativeStart * (ranges.historyEnd - ranges.historyStart)) {
        clearLeadTimer();
        awaitingReplay = false;
      }
      const targetY = fromCheckpointRelease ? rawTargetY : resolveCheckpointTarget(rawTargetY);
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

    registry.onExhibitProgress = (id: string, progress: number) => {
      if (id === "PION-06" && activeFormation && !playback && !awaitingReplay) {
        if (progress >= .99 && leadTimer === undefined) {
          leadTimer = window.setTimeout(() => playFormation(false), 2200);
        } else if (progress < .75) {
          clearLeadTimer();
        }
      }
      if (activeCheckpointId === id && progress >= 0.99) {
        // Preserve exact visual position at completion (zero jump); resume smoothly on next scroll
        clearCheckpointLock(true);
      } else if (activeCheckpointId !== id && progress < 0.75 && window.scrollY < ranges.historyStart + ((registry.chapters?.find((c) => c.id === id)?.nativeFocusCenter ?? 0) * Math.max(1, ranges.historyEnd - ranges.historyStart)) + 200) {
        // If exhibit closed while reversing near it (still in view), re-arm for next forward pass
        completedCheckpoints.delete(id);
      }
    };

    const syncCurrentPosition = () => {
      const scrollY = window.scrollY;
      measureRanges(scrollY);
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
        const scrollY = self.scroll();
        measureRanges(scrollY);
        if (Math.abs(renderedScrollPosition.value - scrollY) < 0.5) {
          applyProgress(scrollY);
        } else {
          targetRenderedScroll(scrollY);
        }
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
      activeFormation = media.matches;
      if (!activeFormation) {
        clearLeadTimer();
        if (playback) {
          playback.kill();
          releaseScrollInputs?.();
          router.push("/home");
        }
        formation.finish();
        page.removeAttribute("data-formation-active");
        page.removeAttribute("data-formation-settled");
        atmosphereActive = true;
        setShowAtmosphere(true);
      }
      syncCurrentPosition();
    };
    media.addEventListener("change", updateMotionMode);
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
      if (checkpointSafetyTimer !== null) {
        window.clearTimeout(checkpointSafetyTimer);
        checkpointSafetyTimer = null;
      }
      registry.onExhibitProgress = null;
      resizeObserver.disconnect();
      media.removeEventListener("change", updateMotionMode);
      clearLeadTimer();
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
            className="journey-formation-skip text-xs font-mono px-3.5 py-2.5 min-h-[44px] rounded-lg bg-[#0D131C]/85 backdrop-blur-sm border border-[#1595D0]/35 text-[#1595D0] hover:bg-[#1595D0]/15 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1595D0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D131C]"
          >
            Skip to Formation →
          </button>
        )}
        <Link
          href="/home"
          data-testid="skip-to-mosaic-button"
          className="text-xs font-mono px-3.5 py-2.5 min-h-[44px] rounded-lg bg-[#0D131C]/85 backdrop-blur-sm border border-[#ED247A]/35 text-[#ED247A] hover:bg-[#ED247A]/15 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ED247A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D131C]"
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
