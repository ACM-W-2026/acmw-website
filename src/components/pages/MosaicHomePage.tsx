import { ArrowDownRight, ArrowLeft, ArrowUpRight, Mail } from "lucide-react";
import { Cormorant_Garamond } from "next/font/google";
import Link from "next/link";
import { CHAPTER_INFO, INTEGRATIONS } from "@/data/acmwData";
import { ChapterEmblem } from "../mosaic/ChapterEmblem";
import { LivingMosaic } from "../mosaic/LivingMosaic";
import { mosaicRegions } from "../mosaic/mosaicRegions";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--mosaic-serif",
});

const contact = INTEGRATIONS.find((item) => item.id === "INTG-01")?.data;
const socials = INTEGRATIONS.find((item) => item.id === "INTG-02")?.data;
const membership = INTEGRATIONS.find((item) => item.id === "INTG-03")?.data;
const chapterEmail = contact?.chapterEmail ?? "acm-w@ssn.edu.in";
const socialLinks = [
  ["Instagram", socials?.instagram],
  ["LinkedIn", socials?.linkedin],
  ["YouTube", socials?.youtube],
] as const;

export function MosaicHomePage({ embedded = false }: { embedded?: boolean }) {
  const Content = embedded ? "div" : "main";
  return (
    <div className={`${display.variable} living-mosaic-page`}>
      {embedded && <p className="formation-narrative">Everything they began, we carry forward.</p>}
      <header className="living-mosaic-top">
        <Link href={embedded ? "/#main-content" : "/"} className="living-mosaic-timeline"><ArrowLeft size={14} aria-hidden="true" /> Back to Timeline Story</Link>
        <span className="living-mosaic-identity">
          <svg viewBox="-40 -42 80 84" aria-hidden="true"><ChapterEmblem /></svg>
          SSN ACM-W
        </span>
      </header>

      <Content id={embedded ? undefined : "main-content"}>
        <header className="living-mosaic-hero">
          <h1 className="living-mosaic-heading">The Living Mosaic</h1>
          <p className="living-mosaic-tagline">Many paths. One thread.</p>
        </header>
        <LivingMosaic forming={embedded} />
        <div className="living-mosaic-fallback" role="navigation" aria-label="Chapter destinations">
          {mosaicRegions.map(({ id, label, href }) => href
            ? <Link key={id} href={href}>{label}</Link>
            : <span key={id} aria-disabled="true">{label} · Coming Soon</span>)}
        </div>

        <section id="join-us" className="living-mosaic-join" aria-labelledby="join-title">
          <svg className="living-mosaic-continuation" viewBox="0 0 600 95" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <path d="M300 0c12 35 4 75-92 80-53 3-126 5-168 15" stroke="#c297a9" opacity=".68" />
            <path d="M300 0c-12 35-4 75 92 80 53 3 126 5 168 15" stroke="#8baebe" opacity=".68" />
          </svg>
          <header className="living-mosaic-join-header">
            <h2 id="join-title" className="living-mosaic-join-title">Become part of the thread.</h2>
            <p className="living-mosaic-join-intro">The next chapter begins with you.</p>
          </header>
          <div className="living-mosaic-pathways">
            <section className="living-mosaic-pathway" aria-labelledby="ssn-pathway-heading">
              <h3 id="ssn-pathway-heading">Join the SSN Chapter</h3>
              <p>Students of SSN College of Engineering can email the chapter to ask how to get involved and what membership requires.</p>
              <a href={`mailto:${chapterEmail}?subject=SSN%20ACM-W%20Chapter%20Registration`}>
                <Mail size={15} aria-hidden="true" /> Email the chapter <ArrowDownRight size={13} aria-hidden="true" />
              </a>
            </section>
            <section className={`living-mosaic-pathway living-mosaic-pathway-global`} aria-labelledby="global-pathway-heading">
              <h3 id="global-pathway-heading">ACM-W Global Membership</h3>
              <p>Explore ACM membership and connect with the wider ACM-W community beyond the SSN student chapter.</p>
              <a href={membership?.membershipUrl ?? "https://www.acm.org/membership"} target="_blank" rel="noopener noreferrer">
                Visit ACM membership <ArrowUpRight size={15} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a className="living-mosaic-secondary-link" href={membership?.acmwGlobalUrl ?? "https://women.acm.org/"} target="_blank" rel="noopener noreferrer">
                Learn about ACM-W <ArrowUpRight size={13} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
              </a>
            </section>
          </div>
        </section>
      </Content>

      <footer className="living-mosaic-footer">
        <div>
          <p className="living-mosaic-footer-identity">{CHAPTER_INFO.name}</p>
          <p>{CHAPTER_INFO.institution} · {CHAPTER_INFO.location}</p>
        </div>
        <div className="living-mosaic-footer-links">
          <a href={`mailto:${chapterEmail}`}>{chapterEmail}</a>
          {socialLinks.map(([label, href]) => href && <a href={href} key={label}>{label}</a>)}
        </div>
      </footer>
    </div>
  );
}
