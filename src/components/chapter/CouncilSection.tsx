"use client";

import { useState } from "react";
import Image from "next/image";
import { CardDeal, type DealCard } from "../ui/card-deal";
import {
  type ChapterMember,
  type ChapterTenure,
  type ChapterVertical,
} from "../../data/chapterTeam";

interface CouncilSectionProps {
  tenures: ChapterTenure[];
  defaultTenureId: string;
}

const portraitPositions: Record<string, string> = {
  "akshaya-lakshmi-s": "center 20%",
  "aarthi-a": "center 60%",
  "ashritha-a": "center 50%",
  "balakumaran-s": "center 38%",
  "darshana-n": "center 8%",
  "diya-bharath": "center 72%",
  "gopika-ganesan": "center 46%",
  "harshini": "center 18%",
  "mantha-sai-manaswini": "center 38%",
  "naren-karthik-kandasamy": "center 42%",
  "ramanan-m": "38% 38%",
  "rhea-sankar": "center 38%",
  "rethanya-p": "68% 32%",
  "s-r-aadhithya": "center 25%",
  "sadhana-m": "center 2%",
  "shree-m": "center 38%",
  "srivathsan-g": "center 38%",
  "subhiksha-g": "center 16%",
  "tejaswin-bhola": "center 42%",
  "adhiti-sudhakar": "center 38%",
  "yadushree-v": "center 6%",
};

function MemberCard({ member }: { member: ChapterMember }) {
  const accent = member.level === "head" ? "#1595D0" : "#C96C8E";

  return (
    <article
      className="flex h-full w-full flex-col overflow-hidden border bg-[var(--deal-bg,#0B131C)] text-[var(--deal-ink,#F5F8FA)] [container-type:size]"
      style={{
        borderRadius: "var(--radius, 14px)",
        borderColor: `${accent}55`,
      }}
    >
      <div className="relative min-h-0 flex-[0_0_75%] overflow-hidden border-b border-white/10 bg-[#060A10]/55">
        {member.image.kind === "photo" ? (
          <Image
            src={member.image.src}
            alt={member.image.alt}
            fill
            sizes="(max-width: 699px) 90vw, (max-width: 899px) 32vw, 24vw"
            className="object-cover"
            style={{ objectPosition: portraitPositions[member.id] ?? "center 30%" }}
            unoptimized
          />
        ) : (
          <div
            role="img"
            aria-label={`Photograph not yet available for ${member.name}`}
            className="relative flex h-full items-end p-[4.5cqw]"
          >
            <div aria-hidden="true" className="absolute inset-0 opacity-40">
              <div className="absolute inset-x-0 top-1/2 border-t border-white/10" />
              <div className="absolute inset-y-0 left-1/2 border-l border-white/10" />
              <div className="absolute inset-[8%] border border-white/10" />
              <span className="absolute right-[10%] top-[14%] h-1.5 w-1.5 rounded-full bg-[#1595D0]" />
              <span className="absolute bottom-[18%] left-[12%] h-1.5 w-1.5 rounded-full bg-[#C96C8E]" />
            </div>
            <span className="relative font-mono text-[clamp(8px,3.3cqw,10px)] uppercase tracking-[0.16em] text-[var(--deal-mute,#A0B0C0)]">
              Portrait pending
            </span>
          </div>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-[2.4cqw]">
        <h4 className="font-serif text-[clamp(12px,5cqw,16px)] font-semibold leading-[1.05] text-[var(--deal-ink,#F5F8FA)]">
          {member.name}
        </h4>
        <p className="mt-[0.7cqw] text-[clamp(10px,3.8cqw,12px)] font-semibold leading-[1.15] text-[var(--deal-mute,#A0B0C0)]">
          {member.designation}
        </p>
        <p className="mt-auto pt-[0.8cqw] font-mono text-[clamp(9px,3.2cqw,10px)] leading-[1.1] text-[var(--deal-mute,#A0B0C0)]">
          {member.yearOfStudy}
        </p>
      </div>
    </article>
  );
}

function VerticalSection({ vertical }: { vertical: ChapterVertical }) {
  const members = [...vertical.members].sort((a, b) => a.displayOrder - b.displayOrder);
  const cards: DealCard[] = members.map((member) => ({
    id: member.id,
    label: `${member.name}, ${member.designation}, ${member.yearOfStudy}`,
    content: <MemberCard member={member} />,
  }));
  const sequenceLength = 1.3 + cards.length * 0.28;

  const verticalHeader = (
    <div
      style={{
        opacity: "clamp(0.75, calc(var(--p, 1) * 8 + 0.75), 1)",
      }}
    >
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
        <h3
          id={`vertical-heading-${vertical.id}`}
          className="font-serif text-2xl text-[#F5F8FA] sm:text-3xl"
        >
          {vertical.name}
        </h3>
      </div>
      <div className="flex items-center gap-3" aria-hidden="true">
        <svg viewBox="0 0 112 18" className="h-4 w-24 text-[#1595D0]" fill="none">
          <path d="M2 13 28 5l20 8 23-9 39 8" stroke="currentColor" strokeOpacity=".55" />
          <circle cx="2" cy="13" r="1.7" fill="#C96C8E" />
          <circle cx="28" cy="5" r="1.7" fill="currentColor" />
          <circle cx="48" cy="13" r="1.7" fill="#C96C8E" />
          <circle cx="71" cy="4" r="1.7" fill="currentColor" />
          <circle cx="110" cy="12" r="1.7" fill="#C96C8E" />
        </svg>
        <span className="h-px flex-1 bg-gradient-to-r from-[#1595D0]/35 via-[#C96C8E]/20 to-transparent" />
      </div>
    </div>
  );

  return (
    <section
      id={`vertical-${vertical.id}`}
      aria-labelledby={`vertical-heading-${vertical.id}`}
      data-testid="team-vertical"
      data-vertical-id={vertical.id}
      data-card-count={cards.length}
      className="scroll-mt-24 border-t border-white/10"
    >
      <CardDeal
        cards={cards}
        sectionLabel={`${vertical.name} members`}
        header={verticalHeader}
        columns={members.length === 5 ? 3 : 4}
        maxCardWidth={300}
        aspect={0.96}
        mobileAspect={0.8}
        radius={14}
        length={sequenceLength}
        tint="#1595D0"
        tintInk="#F5F8FA"
        curl={92}
        headroom={0.23}
        footroom={0.06}
        className="border-b border-white/[0.06]"
      >
        <div aria-hidden="true" className="absolute inset-0 bg-[#05080C]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-18%] bottom-[-16%] h-[82%]"
          style={{
            opacity: "calc(0.14 + var(--form) * 0.46)",
            transform: "translateY(calc((1 - var(--form)) * 3svh))",
            background:
              "radial-gradient(ellipse at 36% 100%, rgba(21,149,208,0.22), transparent 62%), radial-gradient(ellipse at 74% 86%, rgba(237,36,122,0.14), transparent 60%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:radial-gradient(circle,#F5F8FA_0.7px,transparent_1px)] [background-size:46px_46px]"
        />
      </CardDeal>
    </section>
  );
}

export default function CouncilSection({ tenures, defaultTenureId }: CouncilSectionProps) {
  const availableTenures = tenures
    .filter((tenure) => tenure.publicationStatus === "approved")
    .sort((a, b) => a.displayOrder - b.displayOrder);
  const defaultTenure =
    availableTenures.find((tenure) => tenure.id === defaultTenureId) ?? availableTenures[0];
  const [selectedTenureId, setSelectedTenureId] = useState(defaultTenure?.id ?? "");
  const selectedTenure =
    availableTenures.find((tenure) => tenure.id === selectedTenureId) ?? defaultTenure;

  if (!selectedTenure) return null;

  return (
    <section aria-labelledby="student-team-heading" className="space-y-8">
      <header className="mx-auto w-full max-w-7xl border-b border-white/10 px-4 pb-6 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#C96C8E]">
              Student council &amp; teams
            </span>
            <h2
              id="student-team-heading"
              className="mt-2 font-serif text-2xl text-[#F5F8FA] sm:text-3xl"
            >
              {selectedTenure.label} tenure
            </h2>
          </div>
          <div className="flex flex-col gap-2 sm:min-w-56">
            <label htmlFor="chapter-tenure" className="font-mono text-xs text-[#A0B0C0]">
              Council tenure
            </label>
            <select
              id="chapter-tenure"
              value={selectedTenure.id}
              onChange={(event) => setSelectedTenureId(event.target.value)}
              className="min-h-11 rounded-lg border border-[#C96C8E]/40 bg-[#0B131C] px-3 text-sm text-[#F5F8FA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1595D0]"
            >
              {availableTenures.map((tenure) => (
                <option key={tenure.id} value={tenure.id}>
                  {tenure.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A0B0C0]">
          A chapter is shaped by many hands. Meet the people bringing this year’s work together.
        </p>
      </header>

      <div>
        {[...selectedTenure.verticals]
          .sort((a, b) => a.displayOrder - b.displayOrder)
          .map((vertical) => (
            <VerticalSection key={vertical.id} vertical={vertical} />
          ))}
      </div>
    </section>
  );
}
