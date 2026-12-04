"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Maximize2, Minimize2 } from "lucide-react";
import type { GazetteIssue } from "./types";
import { formatMonthYear } from "./format";
import { pad2 } from "./art";
import { affine, constrainCorner, curl, polygon, reflect, type Pt } from "./pageCurl";
import { displayFont, focusRing, monoFont } from "./styles";

/*
 * A Gazette issue as a book. Wide screens show two-page spreads with book
 * proportions; phones show one page at a time. Pages turn by their corner:
 * drag a page (mouse or touch), click or tap it, use the arrows or the arrow
 * keys. Hovering a corner lifts it a little. The slider jumps anywhere, and
 * the PDF stays one click away (it is also the accessible text version).
 */

type Side = "left" | "right";
type Slot = { kind: "page"; index: number } | { kind: "inside" | "end" | "paper" };

type Turn = {
  dir: 1 | -1;
  /** The page area the turning leaf lies in. */
  frame: Side;
  /** The corner being pulled: 0 = top, h = bottom. */
  cy: number;
  /** The face being lifted, the face printed on its back, and the page revealed under it. */
  front: Slot;
  back: Slot;
  under: Slot;
  /** Spread shown once the leaf is fully turned over, or if it falls back flat. */
  turnedTo: number;
  flatTo: number;
  /** Phones going back: the previous page comes back over from the left. */
  startsTurned: boolean;
  /** The mouse is only hovering over a corner. */
  peek?: boolean;
};

const BOOK_RATIO = 1.414; // page height / width of a real book (A-series)
const PHONE_RATIO = 2; // phones show each Gazette page at its own shape
const TURN_MS = 850;

export function GazetteBook({ issue, onClose }: { issue: GazetteIssue; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const pRef = useRef<Pt>({ x: 0, y: 0 });
  const turnRef = useRef<Turn | null>(null);
  const drag = useRef<{ x: number; y: number; base: Pt; moved: boolean } | null>(null);
  const leaving = useRef<Turn | null>(null);
  const goRef = useRef<(dir: 1 | -1) => void>(() => {});

  const pages = issue.pages ?? [];
  const n = pages.length;
  const label = formatMonthYear(issue.month, issue.year);

  const [double, setDouble] = useState(true);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [spread, setSpread] = useState(0);
  const [turn, setTurnState] = useState<Turn | null>(null);
  const [p, setP] = useState<Pt>({ x: 0, y: 0 });
  const [fullscreen, setFullscreen] = useState(false);

  // Refs mirror the state so pointer and animation callbacks see the latest values.
  const setTurn = (t: Turn | null) => {
    turnRef.current = t;
    setTurnState(t);
  };
  const setPoint = (q: Pt) => {
    pRef.current = q;
    setP(q);
  };

  // Open as a modal (focus is kept inside; Escape closes).
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    const mq = window.matchMedia("(min-width: 900px)");
    const update = () => {
      cancelAnimationFrame(raf.current);
      turnRef.current = null;
      setTurnState(null);
      setDouble(mq.matches);
      setSpread(0);
    };
    update();
    mq.addEventListener("change", update);
    const onFs = () => setFullscreen(document.fullscreenElement === el);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      mq.removeEventListener("change", update);
      document.removeEventListener("fullscreenchange", onFs);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  // Size the pages to fit the space, keeping their proportions.
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const sw = el.clientWidth;
      const sh = el.clientHeight;
      const w = double ? Math.min((sw - 230) / 2, (sh - 56) / BOOK_RATIO, 600) : Math.min(sw - 32, (sh - 16) / PHONE_RATIO);
      const width = Math.max(80, Math.floor(w));
      setSize({ w: width, h: Math.floor(width * (double ? BOOK_RATIO : PHONE_RATIO)) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [double]);

  // Spreads: double mode = [ (inside cover | p1), (p2 | p3), ... ]; single = one page each.
  const spreads = double ? Math.floor(n / 2) + 1 : n;
  const left = (s: number): number | null => (double && s >= 1 && 2 * s - 1 < n ? 2 * s - 1 : null);
  const right = (s: number): number | null => {
    const i = double ? 2 * s : s;
    return i >= 0 && i < n ? i : null;
  };
  const slotAt = (side: Side, s: number): Slot => {
    if (!double) return { kind: "page", index: s };
    const i = side === "left" ? left(s) : right(s);
    return i !== null ? { kind: "page", index: i } : { kind: side === "left" ? "inside" : "end" };
  };

  const makeTurn = (dir: 1 | -1, cy: number): Turn | null => {
    const to = spread + dir;
    if (to < 0 || to >= spreads) return null;
    if (double) {
      return dir === 1
        ? { dir, frame: "right", cy, front: slotAt("right", spread), back: slotAt("left", to), under: slotAt("right", to), turnedTo: to, flatTo: spread, startsTurned: false }
        : { dir, frame: "left", cy, front: slotAt("left", spread), back: slotAt("right", to), under: slotAt("left", to), turnedTo: to, flatTo: spread, startsTurned: false };
    }
    return dir === 1
      ? { dir, frame: "right", cy, front: slotAt("right", spread), back: { kind: "paper" }, under: slotAt("right", to), turnedTo: to, flatTo: spread, startsTurned: false }
      : { dir, frame: "right", cy, front: slotAt("right", to), back: { kind: "paper" }, under: slotAt("right", spread), turnedTo: spread, flatTo: to, startsTurned: true };
  };

  // Where the corner rests: flat on its page, or turned all the way over.
  const restPoint = (t: Turn, turned: boolean): Pt => ({ x: turned ? -(size?.w ?? 0) : size?.w ?? 0, y: t.cy });
  // Lift the corner on the way over, so the page curls diagonally.
  const liftFor = (t: Turn) => (size ? (t.cy === 0 ? size.h * 0.12 : -size.h * 0.2) : 0);

  const animate = (to: Pt, ms: number, lift: number, done: () => void) => {
    cancelAnimationFrame(raf.current);
    const from = pRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    const tick = (now: number) => {
      const t = reduce || ms <= 0 ? 1 : Math.min(1, (now - start) / ms);
      const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      setPoint({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e + lift * Math.sin(Math.PI * e) });
      if (t < 1) raf.current = requestAnimationFrame(tick);
      else done();
    };
    raf.current = requestAnimationFrame(tick);
  };

  // Let the leaf finish turning over (or fall back flat), then show that spread.
  const settle = (t: Turn, turned: boolean, lift = 0) => {
    if (!size) return;
    const distance = Math.abs(pRef.current.x - restPoint(t, turned).x) / (2 * size.w);
    animate(restPoint(t, turned), Math.max(220, TURN_MS * distance), lift, () => {
      if (turnRef.current !== t) return;
      setSpread(turned ? t.turnedTo : t.flatTo);
      setTurn(null);
    });
  };

  const go = (dir: 1 | -1) => {
    if (!size) return;
    const current = turnRef.current;
    if (current && !current.peek) return;
    const reuse = current && current.dir === dir;
    const base = reuse ? current : makeTurn(dir, size.h);
    if (!base) return;
    const t = { ...base, peek: false };
    if (!reuse) setPoint(restPoint(t, t.startsTurned));
    setTurn(t);
    settle(t, !t.startsTurned, reuse ? 0 : liftFor(t));
  };
  useEffect(() => {
    goRef.current = go;
  });

  // Arrow keys turn pages. Listening on the window keeps this working even
  // when focus has dropped off a button that was briefly disabled mid-turn.
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return; // let the slider handle its own arrows
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goRef.current(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goRef.current(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Preload the neighbouring pages so turns never wait for an image.
  useEffect(() => {
    for (const s of [spread - 1, spread + 1]) {
      for (const i of [left(s), right(s)]) {
        if (i !== null) {
          const img = new window.Image();
          img.src = pages[i];
        }
      }
    }
  });

  // ----- Pointer: drag a page by its corner, click to turn, hover to peek -----
  const local = (event: PointerEvent): Pt => {
    const rect = book.current?.getBoundingClientRect();
    return { x: event.clientX - (rect?.left ?? 0), y: event.clientY - (rect?.top ?? 0) };
  };

  const unpeek = (t: Turn) => {
    if (leaving.current === t) return;
    leaving.current = t;
    animate(restPoint(t, false), 220, 0, () => {
      leaving.current = null;
      if (turnRef.current === t) setTurn(null);
    });
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!size || event.button !== 0) return;
    const current = turnRef.current;
    if (current && !current.peek) return;
    const at = local(event);
    const dir = (double ? at.x >= size.w : at.x >= size.w / 2) ? 1 : -1;
    const reuse = current && current.dir === dir;
    const base = reuse ? current : makeTurn(dir, at.y < size.h / 2 ? 0 : size.h);
    if (!base) return;
    cancelAnimationFrame(raf.current);
    leaving.current = null;
    const t = { ...base, peek: false };
    if (!reuse) setPoint(restPoint(t, t.startsTurned));
    setTurn(t);
    drag.current = { x: event.clientX, y: event.clientY, base: pRef.current, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!size) return;
    const d = drag.current;
    const t = turnRef.current;
    if (d && t) {
      const dx = event.clientX - d.x;
      const dy = event.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) > 4) d.moved = true;
      if (d.moved) setPoint(constrainCorner({ x: d.base.x + (t.frame === "left" ? -dx : dx), y: d.base.y + dy }, size.w, size.h, t.cy));
      return;
    }
    if (event.pointerType !== "mouse" || !double || (t && !t.peek)) return;

    // Lift a corner a little while the mouse is over it.
    const at = local(event);
    const zone = Math.min(size.w, size.h) * 0.2;
    const corners = [
      { x: 2 * size.w, y: 0, dir: 1 as const, cy: 0 },
      { x: 2 * size.w, y: size.h, dir: 1 as const, cy: size.h },
      { x: 0, y: 0, dir: -1 as const, cy: 0 },
      { x: 0, y: size.h, dir: -1 as const, cy: size.h },
    ];
    const hit = corners.find((c) => Math.hypot(at.x - c.x, at.y - c.y) < zone);
    if (!hit) {
      if (t) unpeek(t);
      return;
    }
    if (t && t.dir === hit.dir && t.cy === hit.cy && leaving.current !== t) return;
    const made = makeTurn(hit.dir, hit.cy);
    if (!made) return;
    const peek = { ...made, peek: true };
    leaving.current = null;
    setPoint(restPoint(peek, false));
    setTurn(peek);
    animate({ x: size.w * 0.82, y: hit.cy === 0 ? size.w * 0.12 : size.h - size.w * 0.12 }, 300, 0, () => {});
  };

  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    const t = turnRef.current;
    if (!d || !t || !size) return;
    if (!d.moved) settle(t, !t.startsTurned, liftFor(t)); // a click or tap turns the page
    else settle(t, pRef.current.x < size.w * 0.5); // let go past the middle to turn it
  };

  const onPointerCancel = () => {
    const t = turnRef.current;
    drag.current = null;
    if (t) settle(t, t.startsTurned);
  };

  const onPointerLeave = () => {
    const t = turnRef.current;
    if (!drag.current && t?.peek) unpeek(t);
  };

  const jump = (to: number) => {
    cancelAnimationFrame(raf.current);
    drag.current = null;
    setTurn(null);
    setSpread(to);
  };

  const toggleFullscreen = () => {
    const el = dialog.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  };

  const pageLabel = (() => {
    const shown = [left(spread), right(spread)].filter((i): i is number => i !== null).map((i) => i + 1);
    return shown.length === 2 ? `${shown[0]}–${shown[1]}` : `${shown[0] ?? 1}`;
  })();
  const busy = !!turn && !turn.peek;

  // ----- Geometry of the turning leaf for this frame -----
  const w = size?.w ?? 0;
  const h = size?.h ?? 0;
  const frame: Side = turn?.frame ?? "right";
  const P = turn ? constrainCorner(p, w, h, turn.cy) : null;
  const shape = turn && P ? curl(w, h, turn.cy, P) : null;
  const fold = shape?.fold ?? null;
  const offset = (side: Side) => (side === "right" && double ? w : 0);
  const toLocal = (q: Pt): Pt => (frame === "right" ? q : { x: w - q.x, y: q.y });
  const dirLocal = (v: Pt): Pt => (frame === "right" ? v : { x: -v.x, y: v.y });
  const toBook = (q: Pt): Pt => {
    const l = toLocal(q);
    return { x: l.x + offset(frame), y: l.y };
  };
  // A point on the leaf -> the same point on the page printed on its back (and back again).
  const leafToBack = (q: Pt): Pt => (frame === "right" ? { x: w - q.x, y: q.y } : q);
  const travelled = turn && P ? Math.hypot(P.x - w, P.y - turn.cy) : 0;
  const shade = Math.min(w * 0.45, travelled * 0.5 + 10);

  const face = (slot: Slot, side: Side, decorative = false) => {
    if (slot.kind === "page") {
      return (
        <PageImage
          src={pages[slot.index]}
          alt={decorative ? "" : `Page ${slot.index + 1} of the ${label} Gazette`}
          number={slot.index + 1}
          label={label}
          side={side}
          plate={double}
          priority={slot.index < 3}
        />
      );
    }
    if (slot.kind === "inside") return <InsideCover issue={issue} />;
    if (slot.kind === "end") return <EndPage issue={issue} />;
    return <Paper side={side} />;
  };

  // Page-edge stacks grow on the side you have read.
  const progress = spreads > 1 ? spread / (spreads - 1) : 0;
  const stackLeft = Math.round(2 + 8 * progress);
  const stackRight = Math.round(2 + 8 * (1 - progress));

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-label={`${issue.issueTitle} reader`}
      className="m-0 h-[100svh] max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-[#F5F8FA] backdrop:bg-[#05080d]/90 backdrop:backdrop-blur-sm"
    >
      <div className="ed-in flex h-full flex-col bg-[radial-gradient(ellipse_at_top,#3a1424,#1a0b12_60%,#0d0709)]">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className={`group inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-white/80 transition-colors hover:text-white ${focusRing}`}
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
            Back to the Gazettes
          </button>
          <p className={`${displayFont} hidden truncate text-xl text-white sm:block`}>{issue.issueTitle}</p>
          <span className={`${monoFont} rounded-full border border-white/15 px-4 py-2 text-xs text-white/75`} aria-live="polite">
            <span className="sr-only">Showing page </span>
            {pageLabel} / {n}
          </span>
        </div>

        {/* The book, with big arrows either side on wide screens */}
        <div ref={stage} className="relative flex min-h-0 flex-1 items-center justify-center gap-6 overflow-hidden px-4">
          {double && (
            <SideArrow label="Previous page" onClick={() => go(-1)} disabled={spread === 0 || busy}>
              <ChevronLeft className="size-6" />
            </SideArrow>
          )}

          {size && (
            <div className="relative shrink-0" style={{ width: double ? 2 * w : w, height: h }}>
              {/* Shadow on the table */}
              <div aria-hidden="true" className="absolute -bottom-10 left-[3%] right-[3%] h-14 rounded-[50%] bg-black/70 blur-2xl" />
              {double && (
                <>
                  {/* Hard cover */}
                  <div
                    aria-hidden="true"
                    className="absolute -inset-x-5 -inset-y-3 rounded-[10px] bg-[linear-gradient(140deg,#8a2d50,#5a1730_55%,#3d0f21)] shadow-[0_40px_70px_-25px_rgba(0,0,0,0.9),inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                  />
                  {/* Edges of the page block */}
                  <div
                    aria-hidden="true"
                    className="absolute bottom-[3px] top-[3px] rounded-l-[2px] bg-[repeating-linear-gradient(90deg,#f1ebe1_0_1px,#c7bcab_1px_2px)]"
                    style={{ right: "100%", width: stackLeft }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute bottom-[3px] top-[3px] rounded-r-[2px] bg-[repeating-linear-gradient(90deg,#c7bcab_0_1px,#f1ebe1_1px_2px)]"
                    style={{ left: "100%", width: stackRight }}
                  />
                </>
              )}

              <div
                ref={book}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerCancel}
                onPointerLeave={onPointerLeave}
                onDragStart={(event) => event.preventDefault()}
                className={`absolute inset-0 touch-none select-none ${busy ? "cursor-grabbing" : "cursor-grab"}`}
              >
                {(double ? (["left", "right"] as const) : (["right"] as const)).map((side) => (
                  <div key={side} className="absolute top-0 overflow-hidden" style={{ left: offset(side), width: w, height: h }}>
                    {turn && shape && side === turn.frame ? (
                      <>
                        {face(turn.under, side, true)}
                        {fold && (
                          // Shadow the lifted leaf casts on the page underneath
                          <div className="absolute inset-0" style={{ clipPath: polygon(shape.lifted.map(toLocal)) }}>
                            <Shade at={toLocal(fold.m)} toward={dirLocal({ x: -fold.n.x, y: -fold.n.y })} size={shade} colour="rgba(0,0,0,0.5)" />
                          </div>
                        )}
                        <div className="absolute inset-0" style={{ clipPath: polygon(shape.flat.map(toLocal)) }}>
                          {face(turn.front, side)}
                        </div>
                      </>
                    ) : (
                      face(slotAt(side, spread), side)
                    )}
                  </div>
                ))}

                {/* Spine */}
                {double && <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-black/35" />}

                {/* The back of the turning leaf, folded over the page */}
                {turn && shape && fold && shape.lifted.length > 2 && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 [filter:drop-shadow(0_4px_14px_rgba(0,0,0,0.45))]">
                    <div
                      className="absolute left-0 top-0 overflow-hidden"
                      style={{
                        width: w,
                        height: h,
                        transformOrigin: "0 0",
                        transform: affine((u) => toBook(reflect(leafToBack(u), fold))),
                        clipPath: polygon(shape.lifted.map(leafToBack)),
                      }}
                    >
                      {face(turn.back, frame === "right" ? "left" : "right", true)}
                      {/* Light catches the rounded fold */}
                      <Shade
                        at={leafToBack(fold.m)}
                        toward={frame === "right" ? { x: fold.n.x, y: -fold.n.y } : { x: -fold.n.x, y: -fold.n.y }}
                        size={shade * 0.8}
                        colour="rgba(255,255,255,0.6)"
                      />
                      <div className="absolute inset-0 bg-[#2a1a10]/[0.06]" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {double && (
            <SideArrow label="Next page" onClick={() => go(1)} disabled={spread === spreads - 1 || busy}>
              <ChevronRight className="size-6" />
            </SideArrow>
          )}
        </div>

        {/* Bottom bar */}
        <div className="flex items-center gap-3 px-4 py-4 sm:gap-4 sm:px-8">
          <IconButton label={fullscreen ? "Exit full screen" : "Full screen"} onClick={toggleFullscreen}>
            {fullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </IconButton>
          {!double && (
            <IconButton label="Previous page" onClick={() => go(-1)} disabled={spread === 0 || busy}>
              <ChevronLeft className="size-4" />
            </IconButton>
          )}
          <input
            type="range"
            min={0}
            max={Math.max(0, spreads - 1)}
            value={spread}
            onChange={(event) => jump(Number(event.target.value))}
            aria-label="Go to page"
            aria-valuetext={`Page ${pageLabel} of ${n}`}
            className="h-1 min-w-0 flex-1 cursor-pointer accent-[#F3E3EA]"
          />
          {!double && (
            <IconButton label="Next page" onClick={() => go(1)} disabled={spread === spreads - 1 || busy}>
              <ChevronRight className="size-4" />
            </IconButton>
          )}
          <a
            href={issue.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-4 text-sm text-white/85 transition-colors hover:bg-white/10 ${focusRing}`}
          >
            <Download className="size-4" aria-hidden="true" />
            <span>
              PDF<span className="sr-only"> of the {label} Gazette, opens in a new tab</span>
            </span>
          </a>
        </div>
      </div>
    </dialog>
  );
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`grid size-11 shrink-0 place-items-center rounded-full border border-white/20 text-white/85 transition-colors hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent ${focusRing}`}
    >
      {children}
    </button>
  );
}

function SideArrow({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`grid size-14 shrink-0 place-items-center rounded-full border border-white/20 bg-white/[0.04] text-white/85 transition-[background-color,transform,opacity] hover:scale-105 hover:bg-white/15 disabled:opacity-20 disabled:hover:scale-100 disabled:hover:bg-white/[0.04] ${focusRing}`}
    >
      {children}
    </button>
  );
}

/** A soft band of shade starting at a line and fading out in one direction. */
function Shade({ at, toward, size, colour }: { at: Pt; toward: Pt; size: number; colour: string }) {
  const length = 6000; // long enough to cover the page whatever the angle
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{
        left: at.x,
        top: at.y - length / 2,
        width: size,
        height: length,
        transformOrigin: `0 ${length / 2}px`,
        transform: `rotate(${Math.atan2(toward.y, toward.x)}rad)`,
        background: `linear-gradient(to right, ${colour}, transparent)`,
      }}
    />
  );
}

/** Spine-side shading so the pages read as bound paper. */
function Gutter({ side }: { side: Side }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 w-[18%] ${side === "left" ? "right-0 bg-gradient-to-l" : "left-0 bg-gradient-to-r"} from-black/30 via-black/[0.06] to-transparent`}
    />
  );
}

/**
 * A Gazette page. In the book it is printed on a cream page with a running
 * head and page number; on phones it fills the page.
 */
function PageImage({
  src,
  alt,
  number,
  label,
  side,
  plate,
  priority,
}: {
  src: string;
  alt: string;
  number: number;
  label: string;
  side: Side;
  plate: boolean;
  priority: boolean;
}) {
  if (!plate) {
    return (
      <div className="absolute inset-0 bg-[#f4efe6]">
        <Image src={src} alt={alt} fill sizes="100vw" preload={priority} draggable={false} className="object-contain" />
        <Gutter side={side} />
      </div>
    );
  }
  return (
    <div className="absolute inset-0 bg-[#f4efe6] bg-[radial-gradient(ellipse_at_center,#f8f4ec,#ece5d8)] [container-type:inline-size]">
      <p className={`${monoFont} absolute inset-x-0 top-[2.6%] text-center text-[2.4cqw] uppercase tracking-[0.22em] text-[#0D131C]/45`}>
        The Gazette · {label}
      </p>
      <div className="absolute left-1/2 top-[6.5%] aspect-[1/2] h-[87%] -translate-x-1/2 shadow-[0_1px_4px_rgba(0,0,0,0.25)]">
        <Image src={src} alt={alt} fill sizes="(min-width: 900px) 30vw, 90vw" preload={priority} draggable={false} className="object-cover" />
      </div>
      <p className={`${displayFont} absolute inset-x-0 bottom-[1.6%] text-center text-[3.4cqw] italic text-[#0D131C]/55`}>{number}</p>
      <Gutter side={side} />
    </div>
  );
}

function Paper({ side }: { side: Side }) {
  return (
    <div className="absolute inset-0 bg-[#efe9e0]">
      <Gutter side={side} />
    </div>
  );
}

/** Left page of the first spread: the issue's own table of contents. */
function InsideCover({ issue }: { issue: GazetteIssue }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#f4efe6] px-[11%] py-[14%] text-left text-[#0D131C] [container-type:inline-size]">
      <p className={`${monoFont} text-[3cqw] uppercase tracking-[0.16em] text-[#0D131C]/60`}>SSN ACM-W · {issue.volume}</p>
      <p className={`${displayFont} mt-[4cqw] text-[12cqw] font-semibold leading-[0.95]`}>The Gazette</p>
      <div className="mt-[3cqw] h-[1.6cqw] border-b border-t-[0.6cqw] border-[#0D131C]" />
      <p className={`${displayFont} mt-[7cqw] text-[7cqw] italic leading-tight text-[#8E3F5E]`}>{formatMonthYear(issue.month, issue.year)}</p>
      <p className="mt-[4cqw] text-[3.8cqw] leading-snug text-[#0D131C]/80">{issue.summary}</p>
      <p className={`${monoFont} mt-[10cqw] text-[3cqw] uppercase tracking-[0.16em] text-[#0D131C]/60`}>In this issue</p>
      <ol className="mt-[3cqw] space-y-[2.5cqw]">
        {issue.highlights.map((item, i) => (
          <li key={item} className="flex gap-[3cqw] border-b border-dotted border-[#0D131C]/30 pb-[2cqw] text-[3.4cqw] leading-snug">
            <span className={`${monoFont} text-[#8E3F5E]`}>{pad2(i + 1)}</span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
      <p className={`${monoFont} absolute inset-x-0 bottom-[6%] text-center text-[2.6cqw] uppercase tracking-[0.18em] text-[#0D131C]/40`}>
        Drag a corner or use the arrows to turn
      </p>
      <Gutter side="left" />
    </div>
  );
}

/** Shown on the right when an issue has an even number of pages. */
function EndPage({ issue }: { issue: GazetteIssue }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#f4efe6] px-[10%] text-center text-[#0D131C] [container-type:inline-size]">
      <p className={`${displayFont} text-[9cqw] font-semibold`}>The End</p>
      <p className="mt-[3cqw] text-[4cqw] text-[#0D131C]/70">Thanks for reading the {formatMonthYear(issue.month, issue.year)} Gazette.</p>
      <Gutter side="right" />
    </div>
  );
}
