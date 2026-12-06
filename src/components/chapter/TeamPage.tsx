"use client";

import { useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, Compass, Home, Sparkles } from "lucide-react";
import { CHAPTER_INFO } from "../../data/acmwData";
import { FACET_DEFINITIONS, FACET_LIST } from "../../data/facets";
import { CHAPTER_TENURES, DEFAULT_CHAPTER_TENURE_ID } from "../../data/chapterTeam";
import CouncilSection from "./CouncilSection";
import ChapterGazette from "./ChapterGazette";
import FacultySpotlight from "./FacultySpotlight";

export default function TeamPage() {
  const router = useRouter();
  const facet = FACET_DEFINITIONS.team;

  return (
    /* overflow-x-clip prevents horizontal scrollbars without disabling position:sticky inside CardDeal. */
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#0D131C] text-[#F5F8FA] selection:bg-[#1595D0]/30 selection:text-white">
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-30"
        aria-hidden="true"
      >
        <div
          className="acmw-air-pocket-1 absolute -top-[15%] right-[5%] h-[680px] w-[680px] rounded-full"
          style={{
            background: `radial-gradient(circle, ${facet.color}22 0%, ${facet.color}06 45%, transparent 70%)`,
          }}
        />
        <div
          className="acmw-air-pocket-2 absolute top-[45%] -left-[12%] h-[580px] w-[580px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(21,149,208,0.12) 0%, rgba(21,149,208,0.03) 45%, transparent 68%)",
          }}
        />
      </div>

      <header className="sticky top-0 z-40 border-b border-[#F5F8FA]/10 bg-[#0D131C]/90 px-4 py-3.5 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-xs text-[#F5F8FA]/60">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="flex min-h-[44px] items-center gap-1 rounded px-1.5 py-2 transition-colors hover:text-[#1595D0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1595D0]"
              aria-label="Return to History Timeline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Timeline</span>
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => router.push("/home")}
              className="flex min-h-[44px] items-center gap-1 rounded px-1.5 py-2 transition-colors hover:text-[#1595D0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1595D0]"
              aria-label="Return to Mosaic Homepage"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Mosaic Home</span>
            </button>
            <span>/</span>
            <span className="font-semibold text-[#1595D0]">{facet.label}</span>
          </div>

          <nav aria-label="Other Facets" className="hidden items-center gap-1 lg:flex">
            {FACET_LIST.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => router.push(`/${f.id}`)}
                className={`min-h-[44px] rounded-md px-3 py-2 text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1595D0] ${
                  f.id === facet.id
                    ? "border border-[#1595D0]/30 bg-[#1595D0]/20 font-semibold text-[#1595D0]"
                    : "text-[#F5F8FA]/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <div
        className="scrollbar-none z-30 flex items-center gap-2 overflow-x-auto border-b border-[#F5F8FA]/10 bg-[#0D131C]/80 px-4 py-2 backdrop-blur-md lg:hidden"
        aria-label="Mobile Facet Selection"
      >
        {FACET_LIST.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => router.push(`/${f.id}`)}
            className={`flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1595D0] ${
              f.id === facet.id
                ? "border border-[#1595D0]/40 bg-[#1595D0]/20 font-semibold text-[#1595D0]"
                : "border border-white/10 text-[#F5F8FA]/60 hover:bg-white/5 hover:text-white"
            }`}
          >
            <span>{f.label}</span>
          </button>
        ))}
      </div>

      <section className="relative mx-auto w-full max-w-7xl px-4 pt-12 pb-8 sm:px-8">
        <div className="max-w-3xl">
          <div
            className="mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: `${facet.color}15`,
              borderColor: `${facet.color}40`,
              color: facet.color,
            }}
          >
            <Sparkles className="h-3 w-3" />
            {facet.badge}
          </div>

          <h1 className="font-serif text-3xl tracking-tight text-[#F5F8FA] sm:text-5xl">
            {facet.label}
          </h1>
        </div>
      </section>

      <main id="main-content" className="relative z-10 flex-1 pb-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
          <FacultySpotlight />
        </div>

        <div className="mx-auto mt-8 flex w-full max-w-7xl justify-end px-4 sm:px-8">
          <a
            href="#chapter-gazette"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#C96C8E]/35 bg-[#C96C8E]/[0.06] px-4 py-2 font-mono text-xs font-semibold tracking-wide text-[#C96C8E] transition-colors hover:bg-[#C96C8E]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C96C8E]"
          >
            View Archive
            <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-12">
          <CouncilSection
            tenures={CHAPTER_TENURES}
            defaultTenureId={DEFAULT_CHAPTER_TENURE_ID}
          />
        </div>

        <div className="mx-auto mt-14 w-full max-w-7xl px-4 sm:px-8">
          <ChapterGazette />
        </div>
      </main>

      <footer className="relative z-10 mt-auto border-t border-[#F5F8FA]/10 bg-[#0D131C] px-4 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <span className="font-serif text-lg font-semibold text-white">
                SSN ACM-W Student Chapter
              </span>
              <span className="rounded border border-[#1595D0]/30 bg-[#1595D0]/20 px-2 py-0.5 font-mono text-xs text-[#1595D0]">
                {CHAPTER_INFO.charter}
              </span>
            </div>
            <p className="max-w-md font-sans text-xs text-[#F5F8FA]/60">
              {CHAPTER_INFO.institution} · {CHAPTER_INFO.location}. Faculty Coordinator:{" "}
              {CHAPTER_INFO.facultySponsor.name}.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => router.push("/home")}
              className="flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1595D0]/30 bg-[#1595D0]/10 px-4 py-2.5 font-mono text-xs text-[#1595D0] transition-colors hover:bg-[#1595D0]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1595D0]"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Return to Living Mosaic</span>
            </button>
            <button
              type="button"
              onClick={() => router.push("/")}
              className="min-h-[44px] rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 font-mono text-xs text-[#F5F8FA]/75 transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1595D0]"
            >
              Revisit Timeline
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
