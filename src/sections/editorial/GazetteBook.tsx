"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Maximize2, Minimize2 } from "lucide-react";
import type { GazetteIssue } from "./types";
import { formatMonthYear } from "./format";
import { pad2 } from "./art";
import { displayFont, focusRing, monoFont } from "./styles";

/*
 * A Gazette issue as a book. Wide screens show two-page spreads, phones one
 * page at a time. Turning a page animates a "leaf" hinged at the spine: its
 * front is the page being turned, its back is the page that lands on the left.
 * Click a page, use the arrows or the keyboard; the slider jumps anywhere.
 * The PDF stays one click away (and is the accessible text version).
 */

type Turn = { dir: 1 | -1; from: number; to: number };
const TURN_MS = 900;

export function GazetteBook({ issue, onClose }: { issue: GazetteIssue; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const leaf = useRef<HTMLDivElement>(null);
  const pages = issue.pages ?? [];
  const n = pages.length;
  const label = formatMonthYear(issue.month, issue.year);

  const [double, setDouble] = useState(true);
  const [spread, setSpread] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [fullscreen, setFullscreen] = useState(false);

  // Open as a modal (focus is kept inside; Escape closes).
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    const mq = window.matchMedia("(min-width: 900px)");
    const update = () => {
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
    };
  }, []);

  // Spreads: double mode = [ (inside cover | p1), (p2 | p3), ... ]; single = one page each.
  const spreads = double ? Math.floor(n / 2) + 1 : n;
  const left = (s: number): number | null => (double && s >= 1 && 2 * s - 1 < n ? 2 * s - 1 : null);
  const right = (s: number): number | null => {
    const i = double ? 2 * s : s;
    return i >= 0 && i < n ? i : null;
  };

  const go = useCallback(
    (dir: 1 | -1) => {
      if (turn) return;
      const to = spread + dir;
      if (to < 0 || to >= spreads) return;
      setTurn({ dir, from: spread, to });
    },
    [turn, spread, spreads],
  );

  // Run the page-turn animation whenever a turn starts.
  useLayoutEffect(() => {
    const el = leaf.current;
    if (!turn || !el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const angles = turn.dir === 1 ? ["0deg", "-180deg"] : ["-180deg", "0deg"];
    const timing = { duration: reduce ? 0 : TURN_MS, easing: "cubic-bezier(0.645, 0.045, 0.355, 1)", fill: "forwards" as const };
    const anim = el.animate([{ transform: `rotateY(${angles[0]})` }, { transform: `rotateY(${angles[1]})` }], timing);
    el.querySelectorAll<HTMLElement>("[data-shade]").forEach((shade) => {
      const front = shade.dataset.shade === "front";
      const frames = front === (turn.dir === 1) ? [0, 0.45] : [0.45, 0];
      shade.animate([{ opacity: frames[0] }, { opacity: frames[1] }], timing);
    });
    anim.onfinish = () => {
      setSpread(turn.to);
      setTurn(null);
    };
    return () => anim.cancel();
  }, [turn]);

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

  // Arrow keys turn pages. Listening on the window keeps this working even
  // when focus has dropped off a button that was briefly disabled mid-turn.
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return; // let the slider handle its own arrows
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);
  const toggleFullscreen = () => {
    const el = dialog.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  };

  // What is shown under the leaf while it turns.
  const staticLeft = turn ? left(turn.dir === 1 ? turn.from : turn.to) : left(spread);
  const staticRight = turn ? right(turn.dir === 1 ? turn.to : turn.from) : right(spread);
  const earlier = turn ? Math.min(turn.from, turn.to) : 0;
  const later = turn ? Math.max(turn.from, turn.to) : 0;

  const pageLabel = (() => {
    const shown = [left(spread), right(spread)].filter((i): i is number => i !== null).map((i) => i + 1);
    return shown.length === 2 ? `${shown[0]}–${shown[1]}` : `${shown[0] ?? 1}`;
  })();

  const renderPage = (i: number | null, side: "left" | "right", blankKind: "inside" | "end" | "paper") => {
    if (i !== null) return <PageImage src={pages[i]} alt={`Page ${i + 1} of the ${label} Gazette`} side={side} priority={i < 3} />;
    if (blankKind === "inside") return <InsideCover issue={issue} />;
    if (blankKind === "end") return <EndPage issue={issue} />;
    return <Paper side={side} />;
  };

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
          <div className="flex items-center gap-2">
            <span className={`${monoFont} text-xs text-white/70`} aria-live="polite">
              <span className="sr-only">Showing page </span>
              {pageLabel} / {n}
            </span>
            <IconButton label="Previous page" onClick={() => go(-1)} disabled={spread === 0 || !!turn}>
              <ChevronLeft className="size-4" />
            </IconButton>
            <IconButton label="Next page" onClick={() => go(1)} disabled={spread === spreads - 1 || !!turn}>
              <ChevronRight className="size-4" />
            </IconButton>
          </div>
        </div>

        {/* The book */}
        <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 [perspective:2600px]">
          <div
            className="relative flex"
            style={{
              height: double ? "min(calc(100svh - 11rem), calc(100vw - 8rem))" : "min(calc(100svh - 11rem), calc((100vw - 2rem) * 2))",
            }}
          >
            {double && (
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => go(-1)}
                className="relative aspect-[1/2] h-full cursor-w-resize"
              >
                {renderPage(staticLeft, "left", spread === 0 || turn?.to === 0 ? "inside" : "paper")}
              </button>
            )}
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => go(1)}
              className="relative aspect-[1/2] h-full cursor-e-resize"
            >
              {renderPage(staticRight, "right", "end")}
            </button>

            {/* Spine shadow */}
            {double && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-16 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(0,0,0,0.28)_45%,rgba(0,0,0,0.4)_50%,rgba(0,0,0,0.28)_55%,transparent)]" />
            )}

            {/* The turning leaf, hinged at the spine */}
            {turn && (
              <div
                ref={leaf}
                aria-hidden="true"
                className="absolute inset-y-0 right-0 z-20 aspect-[1/2] origin-left [transform-style:preserve-3d]"
                style={{ transform: `rotateY(${turn.dir === 1 ? "0deg" : "-180deg"})` }}
              >
                <div className="absolute inset-0 [backface-visibility:hidden]">
                  {renderPage(right(earlier), "right", "end")}
                  <div data-shade="front" className="absolute inset-0 bg-gradient-to-l from-black/70 to-black/10 opacity-0" />
                </div>
                <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  {renderPage(left(later), "left", "paper")}
                  <div data-shade="back" className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/10 opacity-0" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex items-center gap-4 px-4 py-4 sm:px-8">
          <IconButton label={fullscreen ? "Exit full screen" : "Full screen"} onClick={toggleFullscreen}>
            {fullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </IconButton>
          <input
            type="range"
            min={0}
            max={Math.max(0, spreads - 1)}
            value={spread}
            disabled={!!turn}
            onChange={(event) => setSpread(Number(event.target.value))}
            aria-label="Go to page"
            aria-valuetext={`Page ${pageLabel} of ${n}`}
            className="h-1 flex-1 cursor-pointer accent-[#F3E3EA]"
          />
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
      className={`grid size-11 place-items-center rounded-full border border-white/20 text-white/85 transition-colors hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent ${focusRing}`}
    >
      {children}
    </button>
  );
}

/** Spine-side shading so the pages read as bound paper. */
function Gutter({ side }: { side: "left" | "right" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 w-1/5 ${side === "left" ? "right-0 bg-gradient-to-l" : "left-0 bg-gradient-to-r"} from-black/25 to-transparent`}
    />
  );
}

function PageImage({ src, alt, side, priority }: { src: string; alt: string; side: "left" | "right"; priority: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#efe9e0] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)]">
      <Image src={src} alt={alt} fill sizes="(min-width: 900px) 40vw, 90vw" preload={priority} draggable={false} className="object-cover" />
      <Gutter side={side} />
    </div>
  );
}

function Paper({ side }: { side: "left" | "right" }) {
  return (
    <div className="absolute inset-0 bg-[#efe9e0]">
      <Gutter side={side} />
    </div>
  );
}

/** Left page of the first spread: the issue's own table of contents. */
function InsideCover({ issue }: { issue: GazetteIssue }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#efe9e0] px-[9%] py-[12%] text-left text-[#0D131C] [container-type:inline-size]">
      <p className={`${monoFont} text-[3.4cqw] uppercase tracking-[0.16em] text-[#0D131C]/60`}>SSN ACM-W · {issue.volume}</p>
      <p className={`${displayFont} mt-[4cqw] text-[11cqw] font-semibold leading-[0.95]`}>The Gazette</p>
      <div className="mt-[3cqw] h-[1.6cqw] border-t-[0.6cqw] border-b border-[#0D131C]" />
      <p className={`${displayFont} mt-[6cqw] text-[7cqw] italic leading-tight text-[#8E3F5E]`}>{formatMonthYear(issue.month, issue.year)}</p>
      <p className="mt-[4cqw] text-[4.2cqw] leading-snug text-[#0D131C]/80">{issue.summary}</p>
      <p className={`${monoFont} mt-[10cqw] text-[3.4cqw] uppercase tracking-[0.16em] text-[#0D131C]/60`}>In this issue</p>
      <ol className="mt-[3cqw] space-y-[2.5cqw]">
        {issue.highlights.map((item, i) => (
          <li key={item} className="flex gap-[3cqw] border-b border-dotted border-[#0D131C]/30 pb-[2cqw] text-[3.8cqw] leading-snug">
            <span className={`${monoFont} text-[#8E3F5E]`}>{pad2(i + 1)}</span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
      <Gutter side="left" />
    </div>
  );
}

/** Shown on the right when an issue has an even number of pages. */
function EndPage({ issue }: { issue: GazetteIssue }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#efe9e0] px-[10%] text-center text-[#0D131C] [container-type:inline-size]">
      <p className={`${displayFont} text-[9cqw] font-semibold`}>The End</p>
      <p className="mt-[3cqw] text-[4.2cqw] text-[#0D131C]/70">Thanks for reading the {formatMonthYear(issue.month, issue.year)} Gazette.</p>
      <Gutter side="right" />
    </div>
  );
}
