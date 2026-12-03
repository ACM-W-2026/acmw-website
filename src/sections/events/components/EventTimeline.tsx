"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ANNOUNCEMENT_CHANNELS } from "../data";
import { formatEventDate, KIND_LABEL } from "../lib";
import type { EventRecord } from "../types";
import { StatusChip } from "./EventTile";
import { Icon, type IconName } from "./Icon";
import { focusRing, KIND_DOT, OutLink, ReportLink } from "./primitives";

/*
 * The thread, as a living string.
 *
 * 96 points under three forces: a spring back to the resting curve, tension
 * from their neighbours (so disturbances travel along it like a snake), and
 * damping. Dragging the bead pins a point to the pointer; sweeping the mouse
 * across the string plucks it. On release the bead glides to the nearest
 * event and the string wobbles to rest. Rendering writes SVG attributes in
 * requestAnimationFrame; React only re-renders when the selected event
 * changes. Reduced motion: a still string and no idle breathing.
 *
 * Accessibility: the knots are a tablist (arrow keys, Home/End); the
 * spotlight card above is the tabpanel.
 */

const N = 96;
const H = 150;
const BASE = 0.42 * H;
const PAST_FROM = 0.05, PAST_TO = 0.62, NOW = 0.72, FUT_FROM = 0.8, FUT_TO = 0.92;
const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const restY = (f: number) => BASE + 14 * Math.sin(f * Math.PI * 2.4 + 0.8);

type Stop = { key: string; f: number; event?: EventRecord; future: boolean };

export function EventTimeline({ past, upcoming }: { past: EventRecord[]; upcoming: EventRecord[] }) {
  const id = useId();
  const stripRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pastRef = useRef<SVGPathElement>(null);
  const futureRef = useRef<SVGPathElement>(null);
  const litRef = useRef<SVGPathElement>(null);
  const beadRef = useRef<HTMLDivElement>(null);
  const knotRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const stops = useMemo<Stop[]>(() => {
    const idx = (e: EventRecord) => e.date!.year * 12 + e.date!.month - 1;
    const months = past.map(idx);
    const lo = Math.min(...months);
    const span = Math.max(1, Math.max(...months) - lo);
    const n = Math.max(1, past.length - 1);
    const s: Stop[] = past.map((e, i) => ({
      key: e.slug,
      f: past.length === 1 ? (PAST_FROM + PAST_TO) / 2 : PAST_FROM + (0.5 * ((idx(e) - lo) / span) + 0.5 * (i / n)) * (PAST_TO - PAST_FROM),
      event: e,
      future: false,
    }));
    if (upcoming.length) {
      upcoming.forEach((e, i) =>
        s.push({ key: e.slug, f: upcoming.length === 1 ? (FUT_FROM + FUT_TO) / 2 : FUT_FROM + (i / (upcoming.length - 1)) * (FUT_TO - FUT_FROM), event: e, future: true }),
      );
    } else {
      s.push({ key: "next", f: (FUT_FROM + FUT_TO) / 2 + 0.02, future: true });
    }
    return s;
  }, [past, upcoming]);

  // Start on the next upcoming event if there is one, else the latest past event.
  const initial = upcoming.length ? past.length : Math.max(0, past.length - 1);
  const [active, setActive] = useState(initial);
  const [shown, setShown] = useState(initial);
  const [touched, setTouched] = useState(false);

  // Mutable simulation state, shared with the animation loop.
  const sim = useRef({ active: initial, shown: initial, dragging: false, pointerY: 0, beadF: stops[initial]?.f ?? 0.5 });

  const select = (i: number, focus = false) => {
    sim.current.active = i;
    setActive(i);
    setShown(i);
    sim.current.shown = i;
    setTouched(true);
    if (focus) document.getElementById(`${id}-tab-${i}`)?.focus();
  };

  useEffect(() => {
    const strip = stripRef.current;
    const svg = svgRef.current;
    if (!strip || !svg) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = strip.clientWidth;
    const y = new Float32Array(N);
    const vy = new Float32Array(N);
    for (let i = 0; i < N; i++) y[i] = restY(i / (N - 1));
    const nowIdx = Math.round(NOW * (N - 1));

    const xAt = (i: number) => (i / (N - 1)) * W;
    const yAtF = (f: number) => {
      const p = f * (N - 1);
      const i = Math.min(N - 2, Math.max(0, Math.floor(p)));
      return y[i] + (y[i + 1] - y[i]) * (p - i);
    };
    const pathOf = (a: number, b: number) => {
      let d = `M${xAt(a).toFixed(1)} ${y[a].toFixed(1)}`;
      for (let i = a + 1; i < b; i++) {
        const mx = (xAt(i) + xAt(i + 1)) / 2;
        const my = (y[i] + y[i + 1]) / 2;
        d += ` Q${xAt(i).toFixed(1)} ${y[i].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
      }
      return d + ` L${xAt(b).toFixed(1)} ${y[b].toFixed(1)}`;
    };
    const nearestStop = (f: number) => stops.reduce((best, s, i) => (Math.abs(s.f - f) < Math.abs(stops[best].f - f) ? i : best), 0);

    const render = () => {
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      pastRef.current?.setAttribute("d", pathOf(0, nowIdx));
      futureRef.current?.setAttribute("d", pathOf(nowIdx, N - 1));
      const beadIdx = Math.max(1, Math.round(sim.current.beadF * (N - 1)));
      litRef.current?.setAttribute("d", pathOf(0, Math.min(beadIdx, N - 1)));
      if (beadRef.current) {
        beadRef.current.style.left = `${sim.current.beadF * 100}%`;
        beadRef.current.style.transform = `translateY(${yAtF(sim.current.beadF)}px)`;
      }
      stops.forEach((s, i) => {
        const k = knotRefs.current[i];
        if (k) k.style.transform = `translateY(${yAtF(s.f)}px)`;
      });
      svg.style.opacity = "1";
    };

    let frame = 0;
    let visible = true;
    const step = (t: number) => {
      const s = sim.current;
      if (!s.dragging) s.beadF += (stops[s.active].f - s.beadF) * (still ? 1 : 0.14);

      if (!still) {
        for (let i = 1; i < N - 1; i++) {
          const f = i / (N - 1);
          const target = restY(f) + 2.2 * Math.sin(i * 0.22 - t * 0.0017);
          const acc = (target - y[i]) * 0.02 + ((y[i - 1] + y[i + 1]) / 2 - y[i]) * 0.45;
          vy[i] = (vy[i] + acc) * 0.93;
        }
        for (let i = 1; i < N - 1; i++) y[i] += vy[i];
        if (s.dragging) {
          const b = Math.round(s.beadF * (N - 1));
          for (let k = -3; k <= 3; k++) {
            const i = b + k;
            if (i <= 0 || i >= N - 1) continue;
            const w = Math.exp(-(k * k) / 4);
            y[i] += (s.pointerY - y[i]) * 0.45 * w;
            vy[i] *= 1 - 0.6 * w;
          }
        }
      }

      if (s.dragging) {
        const n = nearestStop(s.beadF);
        if (n !== s.shown) {
          s.shown = n;
          setShown(n);
        }
      }
      render();
      frame = visible ? requestAnimationFrame(step) : 0;
    };

    const kick = () => {
      if (!frame && visible) frame = requestAnimationFrame(step);
    };

    // pointer: drag the bead anywhere on the strip; sweeping across plucks it
    const local = (e: PointerEvent) => {
      const r = strip.getBoundingClientRect();
      return { f: Math.min(0.98, Math.max(0.02, (e.clientX - r.left) / r.width)), py: Math.min(H - 20, Math.max(12, e.clientY - r.top)) };
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      try {
        strip.setPointerCapture(e.pointerId);
      } catch {
        // capture is an enhancement; dragging still works without it
      }
      const { f, py } = local(e);
      Object.assign(sim.current, { dragging: true, beadF: f, pointerY: py });
      setTouched(true);
      kick();
    };
    const move = (e: PointerEvent) => {
      const { f, py } = local(e);
      if (sim.current.dragging) {
        sim.current.beadF = f;
        sim.current.pointerY = py;
      } else if (!still && e.pointerType === "mouse") {
        const i = Math.round(f * (N - 1));
        if (i > 0 && i < N - 1 && Math.abs(py - y[i]) < 22) vy[i] += e.movementY * 0.35;
      }
    };
    const up = () => {
      const s = sim.current;
      if (!s.dragging) return;
      s.dragging = false;
      const n = nearestStop(s.beadF);
      s.active = n;
      s.shown = n;
      setActive(n);
      setShown(n);
    };

    strip.addEventListener("pointerdown", down);
    strip.addEventListener("pointermove", move);
    strip.addEventListener("pointerup", up);
    strip.addEventListener("pointercancel", up);

    const ro = new ResizeObserver(() => {
      W = strip.clientWidth;
      render();
    });
    ro.observe(strip);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
    });
    io.observe(strip);

    render();
    kick();
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      strip.removeEventListener("pointerdown", down);
      strip.removeEventListener("pointermove", move);
      strip.removeEventListener("pointerup", up);
      strip.removeEventListener("pointercancel", up);
    };
  }, [stops]);

  const onKey = (e: KeyboardEvent, i: number) => {
    const map: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: stops.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    select((map[e.key] + stops.length) % stops.length, true);
  };
  const stepBy = (d: number) => select((active + d + stops.length) % stops.length);
  const current = stops[shown];

  return (
    <section aria-labelledby={`${id}-title`} className="ev-wrap">
      <div className="ev-dotgrid-faint overflow-hidden rounded-[2rem] border border-(--ev-rule) bg-(--ev-surface)/60">
        {/* ---------- Module header ---------- */}
        <div className="flex items-center justify-between gap-4 border-b border-(--ev-rule) px-6 py-4 sm:px-10">
          <h2 id={`${id}-title`} className="ev-mono text-[0.75rem] tracking-[0.14em] text-(--ev-muted) uppercase">
            <span aria-hidden className="mr-2 inline-block size-1.5 -translate-y-px rounded-full bg-(--ev-pink)" />
            The thread
            <span className="hidden text-(--ev-faint) sm:inline">{touched ? "" : " · drag the bead"}</span>
          </h2>
          <div className="flex items-center gap-1">
            <span aria-live="polite" className="ev-mono mr-3 text-[0.8rem] text-(--ev-faint) tabular-nums">
              <span className="text-(--ev-pink-soft)">{String(shown + 1).padStart(2, "0")}</span> / {String(stops.length).padStart(2, "0")}
            </span>
            <StepButton label="Previous on the thread" icon="arrow-left" onClick={() => stepBy(-1)} />
            <StepButton label="Next on the thread" icon="arrow-right" onClick={() => stepBy(1)} />
          </div>
        </div>

        {/* ---------- Selected event (tabpanel) ---------- */}
        <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${shown}`} className="px-6 pt-10 pb-4 sm:px-10 md:min-h-[19rem]">
          {current.event ? <Spotlight key={current.key} event={current.event} future={current.future} /> : <NextSpotlight key="next" />}
        </div>

        {/* ---------- The string ---------- */}
        <div ref={stripRef} className="relative mx-6 cursor-grab touch-pan-y select-none active:cursor-grabbing sm:mx-10" style={{ height: H + 34 }}>
        <svg ref={svgRef} aria-hidden className="absolute inset-x-0 top-0 w-full overflow-visible opacity-0 transition-opacity duration-500" style={{ height: H }} viewBox={`0 0 1000 ${H}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id={`${id}-lit`} x1="0" x2="1">
              <stop offset="0" stopColor="#1595D0" />
              <stop offset="0.6" stopColor="#F5F8FA" />
              <stop offset="1" stopColor="#ED247A" />
            </linearGradient>
          </defs>
          <path ref={pastRef} stroke="var(--ev-rule-strong)" strokeWidth="1.5" fill="none" />
          <path ref={futureRef} stroke="var(--ev-rule-strong)" strokeWidth="1.5" strokeDasharray="3 7" fill="none" />
          <path ref={litRef} stroke={`url(#${id}-lit)`} strokeWidth="2.25" strokeLinecap="round" fill="none" style={{ filter: "drop-shadow(0 0 6px rgba(237,36,122,0.35))" }} />
        </svg>

        {/* "Now" marker */}
        <span aria-hidden className="pointer-events-none absolute top-2 border-l border-dashed border-(--ev-rule-strong)" style={{ left: `${NOW * 100}%`, height: H - 30 }}>
          <span className="ev-mono absolute -top-1 left-2 text-[0.7rem] tracking-[0.14em] text-(--ev-faint) uppercase">Now</span>
        </span>

        {/* knots (tablist) */}
        <div role="tablist" aria-label="Events in time order" className="absolute inset-x-0 top-0" style={{ height: H }}>
          {stops.map((s, i) => {
            const selected = i === shown;
            return (
              <button
                key={s.key}
                ref={(el) => {
                  knotRefs.current[i] = el;
                }}
                id={`${id}-tab-${i}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`${id}-panel`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={(e) => onKey(e, i)}
                className={`group absolute top-0 -mt-[22px] -ml-[22px] grid size-11 place-items-center rounded-full ${focusRing}`}
                style={{ left: `${s.f * 100}%`, transform: `translateY(${restY(s.f)}px)` }}
              >
                <span className="sr-only">{s.event ? `${s.event.title}, ${formatEventDate(s.event)}` : "What’s next"}</span>
                <span
                  aria-hidden
                  className={`block rounded-full transition-[transform,background-color] duration-300 group-hover:scale-150 ${s.event?.featured ? "size-3.5" : "size-2.5"} ${
                    s.future ? "border-[1.5px] border-(--ev-pink-soft) bg-(--ev-bg)" : selected ? "bg-(--ev-pink)" : "bg-(--ev-text)"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* the bead */}
        <div
          ref={beadRef}
          aria-hidden
          className="pointer-events-none absolute top-0 z-10 -mt-3 -ml-3"
          style={{ left: `${(stops[initial]?.f ?? 0.5) * 100}%`, transform: `translateY(${restY(stops[initial]?.f ?? 0.5)}px)` }}
        >
          <span className="block size-6 rounded-full border-2 border-(--ev-text) bg-(--ev-pink) shadow-[0_0_0_5px_var(--ev-bg),0_0_24px_rgba(237,36,122,0.55)]" />
        </div>

        {/* labels */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-8">
          {stops.map((s, i) => {
            const prev = stops[i - 1]?.event?.date?.year;
            const yr = s.event?.date?.year;
            return (
              <span
                key={s.key}
                className={`ev-mono absolute top-0 -translate-x-1/2 text-center text-[0.7rem] leading-tight tracking-[0.1em] uppercase transition-colors ${i === shown ? "text-(--ev-pink-soft)" : "text-(--ev-faint)"}`}
                style={{ left: `${s.f * 100}%` }}
              >
                {s.event?.date ? MONTH[s.event.date.month - 1] : "Next"}
                {yr && yr !== prev && <span className="block text-(--ev-muted)">{yr}</span>}
              </span>
            );
          })}
        </div>
        </div>
      </div>
    </section>
  );
}

function StepButton({ label, icon, onClick }: { label: string; icon: IconName; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`grid size-11 place-items-center rounded-full border border-(--ev-rule-strong) transition-colors hover:border-(--ev-accent-strong) hover:bg-(--ev-accent-strong) hover:text-white ${focusRing}`}
    >
      <Icon name={icon} />
    </button>
  );
}

function Spotlight({ event, future }: { event: EventRecord; future: boolean }) {
  return (
    <div className="ev-in grid gap-8 md:grid-cols-[1.25fr_1fr] md:items-end md:gap-14">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <StatusChip status={event.status} />
          <span className="ev-mono inline-flex items-center gap-2 text-[0.75rem] tracking-[0.12em] text-(--ev-muted) uppercase">
            <span aria-hidden className={`size-1.5 rounded-full ${KIND_DOT[event.kind]}`} />
            {KIND_LABEL[event.kind]} · {event.edition}
          </span>
        </div>
        <h3 className="ev-display mt-5 text-[clamp(3.25rem,7vw,6rem)] leading-[0.9]">{event.title}</h3>
        <p className="ev-mono mt-4 text-[0.8rem] tracking-[0.1em] text-(--ev-pink-soft) uppercase">
          {formatEventDate(event)}
          {event.venue ? <span className="text-(--ev-faint)"> · {event.venue}</span> : null}
        </p>
      </div>
      <div className="space-y-6">
        <p className="max-w-[44ch] leading-relaxed text-(--ev-muted)">{event.summary}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href={`/events/${event.slug}`}
            className={`group inline-flex min-h-12 items-center gap-3 rounded-full bg-(--ev-pink-strong) px-6 font-medium text-white transition-colors hover:bg-(--ev-accent-strong) ${focusRing}`}
          >
            {future && event.registrationUrl ? "Details & registration" : "Open the event"}
            <Icon name="arrow-right" className="transition-transform group-hover:translate-x-1" />
          </Link>
          {event.report && <ReportLink report={event.report} />}
        </div>
      </div>
    </div>
  );
}

function NextSpotlight() {
  return (
    <div className="ev-in grid gap-8 md:grid-cols-[1.25fr_1fr] md:items-end md:gap-14">
      <div>
        <StatusChip status="upcoming" />
        <h3 className="ev-display mt-5 text-[clamp(3.25rem,7vw,6rem)] leading-[0.9] italic">What’s next?</h3>
        <p className="ev-mono mt-4 text-[0.8rem] tracking-[0.1em] text-(--ev-faint) uppercase">Not announced yet</p>
      </div>
      <div className="space-y-6">
        <p className="max-w-[44ch] leading-relaxed text-(--ev-muted)">
          The next knot isn’t tied yet. New events and their registrations are announced on our channels first.
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          {ANNOUNCEMENT_CHANNELS.map((c) => (
            <li key={c.label}>
              <OutLink href={c.href}>{c.label}</OutLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
