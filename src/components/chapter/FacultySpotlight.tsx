"use client";

import Image from "next/image";
import { CHAPTER_INFO } from "../../data/acmwData";

export default function FacultySpotlight() {
  const coordinator = CHAPTER_INFO.facultyCoordinator;
  return (
    <section
      aria-labelledby="faculty-coordinator-heading"
      className="relative isolate overflow-hidden border-y border-white/10 py-10 sm:py-14"
    >
      <div
        data-testid="faculty-coordinator-card"
        className="flex flex-col items-center gap-7 sm:flex-row sm:gap-12 sm:text-left"
      >
        <div className="relative grid size-36 shrink-0 place-items-center rounded-full border border-dashed border-[#CC97FF] bg-[radial-gradient(ellipse_at_top,#cc97ff35,transparent)] outline outline-offset-8 outline-[#cc97ff44] sm:size-48">
          {coordinator.avatarUrl ? (
            <Image
              src={coordinator.avatarUrl}
              alt={`Portrait of ${coordinator.name}`}
              fill
              sizes="192px"
              className="rounded-full object-cover"
              unoptimized
            />
          ) : (
            <span
              className="font-serif text-5xl italic text-[#e2caff] sm:text-6xl"
              role="img"
              aria-label={`Monogram for ${coordinator.name}`}
            >
              PM
            </span>
          )}
        </div>
        <div>
          <h3
            id="faculty-coordinator-heading"
            className="font-serif text-4xl font-semibold sm:text-5xl"
          >
            {coordinator.name}
          </h3>
          <p className="mt-3 text-[#E2CAFF]">{coordinator.designation}</p>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-[#F5F8FA]/80">
            {coordinator.bio}
          </p>
        </div>
      </div>
    </section>
  );
}
