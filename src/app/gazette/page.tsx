import type { Metadata } from "next";
import { mosaicSectionStyle } from "@/data/mosaicPalette";
import { SectionWordmark } from "@/components/layout/SectionWordmark";
import { MosaicBackLink } from "@/components/layout/MosaicBackLink";
import ChapterGazette from "../../components/chapter/ChapterGazette";

export const metadata: Metadata = { title: "Gazette" };

export default function GazettePage() {
  return (
    <main id="main-content" className="relative min-h-screen bg-[#0D131C] text-[#F5F8FA]">
      <div aria-hidden="true" className="chapter-stars pointer-events-none fixed inset-0" />
      <header className="mosaic-return-row relative" style={mosaicSectionStyle("editorial")}>
        <MosaicBackLink />
        <SectionWordmark pageName="Gazette" />
      </header>
      <div className="relative mx-auto w-full max-w-7xl px-4 py-10 sm:px-8">
        <ChapterGazette />
      </div>
    </main>
  );
}
