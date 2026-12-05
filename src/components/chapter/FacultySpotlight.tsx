"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { CHAPTER_INFO } from "../../data/acmwData";

export default function FacultySpotlight() {
  const coordinator = CHAPTER_INFO.facultyCoordinator;
  const spotlightRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const spotlight = spotlightRef.current;
    if (!spotlight || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof spotlight.animate !== "function") return;

    spotlight.animate(
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 520, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" },
    );
  }, []);

  return (
    <section
      ref={spotlightRef}
      aria-labelledby="faculty-coordinator-heading"
      className="relative isolate overflow-hidden border-y border-white/10 py-7 sm:py-9"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -left-16 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full bg-[#1595D0]/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full bg-[#C96C8E]/10 blur-3xl" />
      <div data-testid="faculty-coordinator-card" className="relative grid gap-7 rounded-2xl border border-[#C96C8E]/30 bg-[#0D131C]/90 p-6 shadow-[0_18px_60px_rgba(5,8,12,0.35)] sm:grid-cols-[auto_1fr] sm:items-center sm:p-8">
        <div className="relative mx-auto flex h-32 w-32 items-center justify-center sm:mx-0 sm:h-40 sm:w-40">
          <div aria-hidden="true" className="absolute inset-0 rounded-full border border-[#1595D0]/30" />
          <div aria-hidden="true" className="absolute inset-2 rounded-full border border-dashed border-[#C96C8E]/35" />
          <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-[#C96C8E]/55 bg-[#C96C8E]/10 font-serif text-2xl font-bold text-[#C96C8E] shadow-[0_0_32px_rgba(21,149,208,0.12)] sm:h-28 sm:w-28">
            {coordinator.avatarUrl ? (
              <Image src={coordinator.avatarUrl} alt={`Portrait of ${coordinator.name}`} fill sizes="112px" className="object-cover" unoptimized />
            ) : (
              <span role="img" aria-label={`Monogram for ${coordinator.name}`}>PM</span>
            )}
          </div>
          <span aria-hidden="true" className="absolute right-2 top-6 h-2 w-2 rounded-full bg-[#1595D0] ring-4 ring-[#1595D0]/10" />
        </div>
        <div className="text-center sm:text-left">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#C96C8E]">Faculty coordinator · chapter guide</p>
          <h2 id="faculty-coordinator-heading" className="mt-2 font-serif text-3xl text-[#F5F8FA] sm:text-4xl">{coordinator.name}</h2>
          <p className="mt-2 text-sm text-[#A0B0C0]">{coordinator.title} · {coordinator.department}</p>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-[#F5F8FA]/75 sm:mx-0 sm:text-base">{coordinator.bio}</p>
        </div>
      </div>
    </section>
  );
}
