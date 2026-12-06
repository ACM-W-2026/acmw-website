"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type DealCard = {
  /** Stable roster ID used as the card's React key. */
  id: string;
  /** The card's face. It fills the card, so size type with container units (cqw) if you like. It's drawn twice:
   *  plain, and filled with the light while it flies. Colour it with var(--deal-bg), var(--deal-ink) and
   *  var(--deal-mute) (with your own fallbacks) and the filled copy picks up the light's colours. */
  content: ReactNode;
  /** What screen readers hear for this card. */
  label: string;
};

type Props = {
  cards: DealCard[];
  /** Grid columns on wider screens. Phones get one, full width, and scroll through it. */
  columns?: number;
  /** Maximum card width on larger screens. */
  maxCardWidth?: number;
  /** Card height as a share of its width on tablet/desktop. */
  aspect?: number;
  /** Card height as a share of its width on narrow mobile viewports (<700px). */
  mobileAspect?: number;
  /** Corner radius of the cards, in pixels. */
  radius?: number;
  /** Height of the section, in screens. More is slower. */
  length?: number;
  /** The light: cards fill with it as they fly in and drain to plain a beat after landing, and it glows through the
   *  gaps after them, following the pointer. */
  tint?: string;
  /** Text colour on a card while it's filled with the light. */
  tintInk?: string;
  /** How far the cards curl in flight, in degrees across the card. */
  curl?: number;
  /** Share of the screen kept free above and below the grid. */
  headroom?: number;
  footroom?: number;
  /** Optional header rendered inside the pinned stage (and above the static grid in reduced motion). */
  header?: ReactNode;
  /** Layers inside the pinned screen, under the cards. They can read --p (scroll progress), --form (how many have
   *  landed, 0 to 1) and --pan (how far a phone's stack has scrolled up, in pixels). */
  children?: ReactNode;
  sectionLabel?: string;
  className?: string;
};

const SEG = 12; // strips per card, enough to keep the curl smooth without duplicating excessive card content
const HALF = SEG / 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

type FrameTask = (now: number) => boolean;

const frameTasks = new Set<FrameTask>();
let sharedFrame = 0;

function runFrameTasks(now: number) {
  sharedFrame = 0;
  for (const task of [...frameTasks]) {
    if (!task(now)) frameTasks.delete(task);
  }
  if (frameTasks.size && !sharedFrame) {
    sharedFrame = requestAnimationFrame(runFrameTasks);
  }
}

function wakeFrameTask(task: FrameTask) {
  frameTasks.add(task);
  if (!sharedFrame) sharedFrame = requestAnimationFrame(runFrameTasks);
}

function cancelFrameTask(task: FrameTask) {
  frameTasks.delete(task);
  if (!frameTasks.size && sharedFrame) {
    cancelAnimationFrame(sharedFrame);
    sharedFrame = 0;
  }
}

/** A card's face: plain, the same face filled with the light under a soft mask, and the shading. */
function Face({ card }: { card: DealCard }) {
  return (
    <>
      <div className="absolute inset-0">{card.content}</div>
      {/* The same face filled with the light, shown through a soft round mask anchored at the top right corner: it
        grows to fill the card and shrinks back to drain it, its edge a wide soft curve. */}
      <div
        className="absolute inset-0"
        style={{
          ["--deal-bg" as string]: "var(--tint)",
          ["--deal-ink" as string]: "var(--tint-ink)",
          ["--deal-mute" as string]:
            "color-mix(in srgb, var(--tint-ink) 76%, transparent)",
          maskImage:
            "radial-gradient(circle at 100% 0%, #000 calc(var(--fill) * 150% - 40%), transparent calc(var(--fill) * 150%))",
          WebkitMaskImage:
            "radial-gradient(circle at 100% 0%, #000 calc(var(--fill) * 150% - 40%), transparent calc(var(--fill) * 150%))",
        }}
      >
        {card.content}
      </div>
      {/* The light spans the whole card in every strip, so it reads as one surface. */}
      <span
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--shade)", opacity: "var(--sh)" }}
      />
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          background: "linear-gradient(270deg, var(--shade), transparent 45%)",
          opacity: "var(--edge-r)",
        }}
      />
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          background: "linear-gradient(90deg, var(--shade), transparent 45%)",
          opacity: "var(--edge-l)",
        }}
      />
    </>
  );
}

/** One strip of a card: its slice of the face, and the next strip hinged on its far edge. */
function Strip({ card, side, k }: { card: DealCard; side: 1 | -1; k: number }) {
  const a = side > 0 ? 0.5 + k / SEG : 0.5 - (k + 1) / SEG;
  const b = 1 - a - 1 / SEG;
  // Each strip overlaps its neighbours by a pixel, so no hairline shows between them.
  const pct = (v: number) => `calc(${(v * 100).toFixed(3)}% - 1px)`;
  const turn =
    side > 0
      ? `rotateY(calc(var(--r) * ${k === 0 ? 0.5 : 1}deg))`
      : `rotateY(calc(var(--l) * ${k === 0 ? -0.5 : -1}deg))`;
  return (
    <div
      className="absolute top-0 h-full [transform-style:preserve-3d]"
      style={{
        width: k === 0 ? `${100 / SEG}%` : "100%",
        ...(side > 0
          ? { left: k === 0 ? "50%" : "100%", transformOrigin: "0 50%" }
          : { right: k === 0 ? "50%" : "100%", transformOrigin: "100% 50%" }),
        transform: turn,
      }}
    >
      <div
        className="absolute top-0 h-full overflow-hidden"
        style={{
          left: `${(-a * SEG * 100).toFixed(3)}%`,
          width: `${SEG * 100}%`,
          borderRadius: "var(--radius)",
          clipPath: `inset(0 ${pct(b)} 0 ${pct(a)})`,
        }}
      >
        <Face card={card} />
      </div>
      {k + 1 < HALF && (
        <div className="absolute inset-0 [transform-style:preserve-3d]">
          <Strip card={card} side={side} k={k + 1} />
        </div>
      )}
    </div>
  );
}

/**
 * Cards dealt into a grid on the wind. As you scroll, one card after another rises from the lower corner on its
 * side of the grid, nearly edge on, turned and curled on its inner edge like a sheet of paper, tinted by the light,
 * filling with the light as it rises, then untwists and flattens into its cell, and the light drains out of it
 * with a soft curved edge as the next one lands. The light behind the grid grows as the cards land and, once they're down, follows the pointer,
 * glowing through the gaps between them.
 */
export function CardDeal({
  cards,
  columns = 4,
  maxCardWidth = 340,
  aspect = 0.96,
  mobileAspect,
  radius = 24,
  length = 3.6,
  tint = "#1595D0",
  tintInk = "#F5F8FA",
  curl = 100,
  headroom = 0.16,
  footroom = 0.12,
  header,
  children,
  sectionLabel,
  className = "",
}: Props) {
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const layers = useRef<HTMLDivElement>(null);
  // Deterministic SSR baseline (false) prevents hydration mismatch; synced in useEffect.
  const [reducedMotion, setReducedMotion] = useState(false);

  const settings = useRef({
    columns,
    maxCardWidth,
    aspect,
    mobileAspect: mobileAspect ?? aspect,
    length,
    curl,
    headroom,
    footroom,
  });
  useEffect(() => {
    settings.current = {
      columns,
      maxCardWidth,
      aspect,
      mobileAspect: mobileAspect ?? aspect,
      length,
      curl,
      headroom,
      footroom,
    };
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const sec = section.current!;
    const pane = panel.current!;
    const animatedLayers = layers.current!;
    const els = [...pane.querySelectorAll<HTMLDivElement>("[data-card]")];
    const cardLayer = pane.querySelector<HTMLDivElement>("[data-card-layer]")!;
    const light = pane.querySelector<HTMLDivElement>("[data-light]")!;
    const dealHeader = pane.querySelector<HTMLDivElement>("[data-deal-header]");
    const n = els.length;
    if (n === 0) return;

    let then = performance.now();
    let P = -1;
    let W = 0;
    let H = 0;
    let size = { w: 0, h: 0 };
    let grid: { x: number; y: number }[] = [];
    let overflow = 0;
    let side: number[] = []; // which corner each card comes from: -1 lower left, 1 lower right
    let box = { x: 0, y: 0, w: 0, h: 0 };
    let sectionTop = 0;
    let sectionHeight = 0;
    let completedThrough = 0;
    let previousLastStarted = -1;
    let previousPan = Number.NaN;
    let layoutDirty = true;
    const settled = els.map(() => false);
    const drained = els.map(() => false);
    const promoted = els.map(() => false);
    const glow = { x: 0, y: 0, tx: 0, ty: 0 };

    const layout = () => {
      W = pane.clientWidth;
      H = pane.clientHeight;
      const {
        columns,
        maxCardWidth,
        aspect,
        mobileAspect,
        length,
        headroom,
        footroom,
      } = settings.current;
      // Phones get one column at full width; when that's taller than the screen the section grows and the stack
      // scrolls up as the cards land, so every card is seen arriving.
      const phone = W < 700;
      const cols = phone
        ? 1
        : Math.min(W < 900 ? Math.min(3, columns) : columns, n);
      const rows = Math.ceil(n / cols);
      const cardAspect = phone ? mobileAspect : aspect;
      const gap = phone ? 14 : Math.min(22, Math.max(12, W * 0.014));
      const availW = Math.min(W * 0.9, 1100);
      const availH = H * (1 - headroom - footroom);
      const w = phone
        ? Math.min(availW, 400)
        : Math.min(
            maxCardWidth,
            (availW - gap * (cols - 1)) / cols,
            (availH - gap * (rows - 1)) / rows / cardAspect,
          );
      size = { w, h: w * cardAspect };
      const totalW = cols * w + (cols - 1) * gap;
      const totalH = rows * size.h + (rows - 1) * gap;
      overflow = Math.max(0, totalH - availH);
      const top = H * headroom + Math.max(0, (availH - totalH) / 2) - H / 2;
      // Cards in the left half of the grid rise from the lower left corner, the rest from the lower right; in one
      // column they take turns.
      side = els.map((_, i) =>
        cols === 1 ? (i % 2 ? 1 : -1) : i % cols < cols / 2 ? -1 : 1,
      );
      grid = els.map((_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const rowCount = Math.min(cols, n - r * cols);
        const rowWidth = rowCount * w + (rowCount - 1) * gap;
        return {
          x: -rowWidth / 2 + c * (w + gap) + w / 2,
          y: top + r * (size.h + gap) + size.h / 2,
        };
      });
      box = { x: -totalW / 2, y: top, w: totalW, h: totalH };
      els.forEach((el) => {
        el.style.width = `${w}px`;
        el.style.height = `${size.h}px`;
        el.style.margin = `${-size.h / 2}px 0 0 ${-w / 2}px`;
      });
      pane.style.perspective = `${Math.max(900, W * 1.1)}px`;
      sec.style.height = `calc(${length} * 100svh + ${Math.round(overflow * 1.6)}px)`;
      const rect = sec.getBoundingClientRect();
      sectionTop = rect.top + window.scrollY;
      sectionHeight = rect.height;
      layoutDirty = true;
    };

    const renderCard = (i: number, run: number, pan: number, curl: number) => {
      const el = els[i];
      const strips = el.children[0] as HTMLElement;
      const flat = el.children[1] as HTMLElement;

      if (run <= 0) {
        if (el.style.visibility !== "hidden") el.style.visibility = "hidden";
        if (promoted[i]) {
          el.style.willChange = "";
          promoted[i] = false;
        }
        settled[i] = false;
        drained[i] = false;
        return 0;
      }

      const g = grid[i];
      const s = side[i];
      if (run >= 1) {
        if (!settled[i]) {
          el.style.transform = `translate3d(${g.x.toFixed(1)}px, ${g.y.toFixed(1)}px, 0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)`;
          el.style.visibility = "visible";
          el.style.setProperty("--r", "0");
          el.style.setProperty("--l", "0");
          el.style.setProperty("--sh", "0");
          el.style.setProperty("--edge-r", "0");
          el.style.setProperty("--edge-l", "0");
          strips.style.visibility = "hidden";
          flat.style.visibility = "";
          settled[i] = true;
        } else if (layoutDirty) {
          el.style.transform = `translate3d(${g.x.toFixed(1)}px, ${g.y.toFixed(1)}px, 0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)`;
        }
        if (promoted[i]) {
          el.style.willChange = "";
          promoted[i] = false;
        }
        const fill = run >= 1.35
          ? 0
          : smooth(clamp(1 / 0.55)) * (1 - smooth(clamp((run - 0.95) / 0.4)));
        if (!drained[i] || run < 1.35) {
          el.style.setProperty("--fill", fill.toFixed(3));
          drained[i] = run >= 1.35;
        }
        return 1;
      }

      settled[i] = false;
      drained[i] = false;
      if (!promoted[i]) {
        el.style.willChange = "transform";
        promoted[i] = true;
      }
      const t = clamp(run);
      const e = 1 - (1 - t) ** 1.45;
      const u = 1 - e;
      const from = {
        x: g.x + s * W * 0.2,
        y: H / 2 + size.h * 0.75 + H * 0.08 + pan,
      };
      const via = { x: g.x + s * W * 0.03, y: g.y + H * 0.3 + pan };
      const x = u * u * from.x + 2 * u * e * via.x + e * e * g.x;
      const y = u * u * from.y + 2 * u * e * via.y + e * e * g.y;
      const z = Math.sin(Math.PI * t) * 140;
      const v = (1 - t) ** 1.5;
      const rx = 28 * v;
      const ry = -s * 62 * v ** 1.3;
      const rz = -s * 58 * v ** 1.2;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
      el.style.visibility = "visible";

      const bend = curl * (1 - t) ** 1.2;
      const inner = bend / HALF;
      const outer = (bend * 0.08) / HALF;
      const flatNow = bend < 0.25;
      strips.style.visibility = flatNow ? "hidden" : "";
      flat.style.visibility = flatNow ? "" : "hidden";
      el.style.setProperty("--r", (s < 0 ? inner : outer).toFixed(3));
      el.style.setProperty("--l", (s < 0 ? outer : inner).toFixed(3));
      const face =
        Math.cos((ry * Math.PI) / 180) * Math.cos((rx * Math.PI) / 180);
      el.style.setProperty("--sh", (0.35 * (1 - face * face)).toFixed(3));
      const edge = Math.min(0.32, bend / 320).toFixed(3);
      el.style.setProperty("--edge-r", s < 0 ? edge : "0");
      el.style.setProperty("--edge-l", s < 0 ? "0" : edge);
      el.style.setProperty(
        "--fill",
        (smooth(clamp(t / 0.55)) * (1 - smooth(clamp((run - 0.95) / 0.4)))).toFixed(3),
      );
      return smooth(clamp((t - 0.6) / 0.4));
    };

    const frame: FrameTask = (now) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const { curl } = settings.current;

      const target = clamp((window.scrollY - sectionTop) / Math.max(1, sectionHeight - H));
      P = P < 0 ? target : P + (target - P) * (1 - Math.exp(-dt * 7));
      if (dealHeader) dealHeader.style.opacity = clamp(P * 8 + 0.75, 0.75, 1).toFixed(3);
      animatedLayers.style.setProperty("--p", P.toFixed(4));

      // One card after another: each starts STEP after the last and takes FLIGHT to land.
      // Each flight is long and the next starts well before it ends, so two cards are usually in the air.
      const START = 0.04;
      const FLIGHT = n > 1 ? (0.8 - START) / (1 + (n - 1) * 0.32) : 0.76;
      const STEP = FLIGHT * 0.32;
      const pt = clamp(
        (P - (START + FLIGHT * 0.8)) / (0.95 - (START + FLIGHT * 0.8)),
      );
      const pan = overflow * smooth(pt);
      animatedLayers.style.setProperty("--pan", pan.toFixed(1));
      if (Math.abs(pan - previousPan) > 0.05) {
        cardLayer.style.transform =
          pan > 0.05 ? `translate3d(0, ${(-pan).toFixed(1)}px, 0)` : "none";
        previousPan = pan;
      }

      const completeCount = Math.max(
        0,
        Math.min(n, Math.floor((P - START - FLIGHT) / STEP) + 1),
      );
      const lastStarted = Math.min(n - 1, Math.floor((P - START) / STEP));
      const firstActive = Math.max(
        0,
        Math.floor((P - START - 1.35 * FLIGHT) / STEP),
      );
      let landed = completeCount / n;

      if (layoutDirty) {
        for (let i = 0; i < n; i += 1) {
          const rawRun = (P - START - i * STEP) / FLIGHT;
          const run = i < completeCount ? Math.max(1, rawRun) : rawRun;
          const progress = renderCard(i, run, pan, curl);
          if (run < 1) landed += progress / n;
        }
        layoutDirty = false;
        completedThrough = completeCount;
      } else {
        if (completeCount < completedThrough) {
          for (let i = completeCount; i < completedThrough; i += 1) {
            settled[i] = false;
            drained[i] = false;
          }
        } else {
          for (let i = completedThrough; i < completeCount; i += 1) {
            renderCard(i, Math.max(1, (P - START - i * STEP) / FLIGHT), pan, curl);
          }
        }

        if (lastStarted < previousLastStarted) {
          for (let i = lastStarted + 1; i <= previousLastStarted; i += 1) {
            renderCard(i, (P - START - i * STEP) / FLIGHT, pan, curl);
          }
        }

        for (let i = firstActive; i <= lastStarted; i += 1) {
          if (i >= completedThrough && i < completeCount) continue;
          const run = (P - START - i * STEP) / FLIGHT;
          if (run < 1) landed += renderCard(i, run, pan, curl) / n;
          else renderCard(i, run, pan, curl);
        }
        completedThrough = completeCount;
      }
      previousLastStarted = lastStarted;
      // Keep --form strictly below 1 until every card has entered its settled grid slot.
      const form = settled.every(Boolean) ? 1 : Math.min(0.999, landed);
      animatedLayers.style.setProperty("--form", form.toFixed(3));

      // The light behind the grid: it follows the pointer once the cards are down, and rests in the middle when
      // the pointer is away.
      const k = 1 - Math.exp(-dt * 6);
      glow.x += (glow.tx - glow.x) * k;
      glow.y += (glow.ty - glow.y) * k;
      light.style.opacity = landed.toFixed(3);
      light.style.setProperty("--gx", `${(W / 2 + glow.x).toFixed(1)}px`);
      light.style.setProperty("--gy", `${(H / 2 + glow.y).toFixed(1)}px`);

      // Rest once the scroll has eased in and the light has caught up with the pointer, or when off screen; a scroll,
      // the pointer or a resize wakes it.
      const moving =
        Math.abs(target - P) > 1e-4 ||
        Math.abs(glow.tx - glow.x) + Math.abs(glow.ty - glow.y) > 0.5;
      return visible && moving;
    };

    let visible = typeof IntersectionObserver === "undefined";
    const wake = () => {
      if (!visible) return;
      if (!frameTasks.has(frame)) then = performance.now();
      wakeFrameTask(frame);
    };
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([e]) => {
          visible = e.isIntersecting;
          if (visible) wake();
          else cancelFrameTask(frame);
        },
        { rootMargin: "100px" },
      );
      io.observe(sec);
    }
    addEventListener("scroll", wake, { passive: true });

    layout();
    const onResize = () => {
      layout();
      wake();
    };
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(onResize);
      ro.observe(pane);
    } else {
      addEventListener("resize", onResize);
    }
    wake();

    const onMove = (e: PointerEvent) => {
      const b = pane.getBoundingClientRect();
      glow.tx = e.clientX - b.left - b.width / 2;
      glow.ty = e.clientY - b.top - b.height / 2;
      wake();
    };
    const onLeave = () => {
      glow.tx = 0;
      glow.ty = box.y + box.h / 2;
      wake();
    };
    onLeave();
    pane.addEventListener("pointermove", onMove);
    pane.addEventListener("pointerleave", onLeave);
    return () => {
      io?.disconnect();
      cancelFrameTask(frame);
      removeEventListener("scroll", wake);
      ro?.disconnect();
      removeEventListener("resize", onResize);
      pane.removeEventListener("pointermove", onMove);
      pane.removeEventListener("pointerleave", onLeave);
    };
  }, [cards.length, reducedMotion]);

  if (reducedMotion) {
    const desktopCols = Math.min(columns, cards.length);
    const cardGridClass = desktopCols === 2 ? "md:mx-auto md:max-w-[660px]" : "";
    const cardBasis =
      desktopCols === 2
        ? "sm:basis-[calc(50%_-_0.625rem)]"
        : desktopCols === 3
          ? "md:basis-[calc(33.333%_-_0.833rem)]"
          : desktopCols >= 4
            ? "md:basis-[calc(33.333%_-_0.833rem)] lg:basis-[calc(25%_-_0.9375rem)]"
            : "";

    return (
      <section
        ref={section}
        aria-label={sectionLabel}
        data-testid="card-deal-sequence"
        data-card-count={cards.length}
        data-reduced-motion="true"
        className={`relative ${className}`}
      >
        <div
          ref={panel}
          className="relative overflow-hidden py-8 sm:py-10"
          style={
            {
              "--tint": tint,
              "--tint-ink": tintInk,
              "--shade": "#05080C",
              "--radius": `${radius}px`,
              "--p": 1,
              "--form": 1,
              "--pan": 0,
            } as CSSProperties
          }
        >
          {children}
          <div
            data-light
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              opacity: 0.55,
              background:
                "radial-gradient(circle 34vmax at 50% 55%, color-mix(in srgb, var(--tint) 38%, transparent) 0%, transparent 68%), radial-gradient(ellipse 42% 28% at 68% 78%, color-mix(in srgb, #ED247A 16%, transparent), transparent 76%)",
            }}
          />
          <div className="relative z-10 mx-auto w-full max-w-[1100px] px-4 sm:px-6">
            {header ? <div className="mb-6">{header}</div> : null}
            <div
              className={`flex flex-wrap justify-center gap-3.5 sm:gap-5 ${cardGridClass}`}
            >
              {cards.map((card) => (
                <div
                  key={card.id}
                  data-card
                  data-member-id={card.id}
                  data-testid={`deal-card-${card.id}`}
                  aria-hidden="true"
                  className={`w-full max-w-[400px] overflow-hidden md:max-w-none ${cardBasis}`}
                  style={
                    {
                      visibility: "visible",
                      "--fill": 0,
                      aspectRatio: (1 / aspect).toFixed(4),
                      borderRadius: "var(--radius)",
                    } as CSSProperties
                  }
                >
                  {card.content}
                </div>
              ))}
            </div>
          </div>
          <ul className="sr-only">
            {cards.map((c) => (
              <li key={c.id}>{c.label}</li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={section}
      aria-label={sectionLabel}
      data-testid="card-deal-sequence"
      data-card-count={cards.length}
      className={`relative ${className}`}
      style={{ height: `calc(${length} * 100svh)` }}
    >
      <div
        ref={panel}
        className="sticky top-0 h-svh overflow-hidden"
        style={
          {
            "--tint": tint,
            "--tint-ink": tintInk,
            "--shade": "#05080C",
            "--radius": `${radius}px`,
            "--p": 0,
            "--form": 0,
            "--pan": 0,
          } as CSSProperties
        }
      >
        <div
          ref={layers}
          data-deal-layers
          className="pointer-events-none absolute inset-0"
          style={{ "--p": 0, "--form": 0, "--pan": "0px" } as CSSProperties}
        >
          {children}
        </div>
        {/* The light behind the grid: grows as the cards land, follows the pointer, shows through the gaps. */}
        <div
          data-light
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: 0,
            background:
              "radial-gradient(circle 34vmax at var(--gx, 50%) var(--gy, 50%), color-mix(in srgb, var(--tint) 68%, white) 0%, color-mix(in srgb, var(--tint) 45%, transparent) 38%, transparent 70%), radial-gradient(ellipse 42% 28% at 68% 78%, color-mix(in srgb, #ED247A 22%, transparent), transparent 76%)",
          }}
        />
        {header ? (
          <div data-deal-header className="pointer-events-none relative z-20 w-full bg-gradient-to-b from-[#05080C] via-[#05080C]/90 to-transparent pb-6 pt-[78px] sm:pt-[84px]">
            <div className="mx-auto w-full max-w-[1100px] px-4 sm:px-6">{header}</div>
          </div>
        ) : null}
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 z-10 h-0 w-0 [transform-style:preserve-3d]"
          data-card-layer
          aria-hidden="true"
        >
          {cards.map((card) => (
            <div
              key={card.id}
              data-card
              data-member-id={card.id}
              data-testid={`deal-card-${card.id}`}
              aria-hidden="true"
              className="absolute top-0 left-0 [transform-style:preserve-3d]"
              style={{ visibility: "hidden" }}
            >
              {/* Bent, the card is a chain of strips; flat, it's one face, so no seam shows along its edges. */}
              <div
                data-strips
                className="absolute inset-0 [transform-style:preserve-3d]"
              >
                <Strip card={card} side={1} k={0} />
                <Strip card={card} side={-1} k={0} />
              </div>
              <div
                data-flat
                className="absolute inset-0 overflow-hidden"
                style={{ borderRadius: "var(--radius)", visibility: "hidden" }}
              >
                <Face card={card} />
              </div>
            </div>
          ))}
        </div>
        <ul className="sr-only">
          {cards.map((c) => (
            <li key={c.id}>{c.label}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default CardDeal;
