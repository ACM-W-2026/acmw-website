import { ArrowUpRight, Mail } from "lucide-react";
import Link from "next/link";
import { CHAPTER_INFO, INTEGRATIONS } from "@/data/acmwData";
import { MosaicBackLink } from "@/components/layout/MosaicBackLink";
import { SectionWordmark } from "@/components/layout/SectionWordmark";
import { LivingMosaic } from "../mosaic/LivingMosaic";
import { mosaicRegions } from "../mosaic/mosaicRegions";

const contact = INTEGRATIONS.find((item) => item.id === "INTG-01")?.data;
const socials = INTEGRATIONS.find((item) => item.id === "INTG-02")?.data;
const membership = INTEGRATIONS.find((item) => item.id === "INTG-03")?.data;
const chapterEmail = contact?.chapterEmail ?? "acm-w@ssn.edu.in";
const socialLinks = [
  ["Instagram", socials?.instagram, <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></>],
  ["LinkedIn", socials?.linkedin, <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M8 11v6m4 0v-6m0 2a2 2 0 0 1 4 0v4" /><circle cx="8" cy="7.5" r="1" fill="currentColor" stroke="none" /></>],
  ["YouTube", socials?.youtube, <><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none" /></>],
] as const;

export function MosaicHomePage({ embedded = false }: { embedded?: boolean }) {
  const Content = embedded ? "div" : "main";
  return (
    <div className="living-mosaic-page">
      {embedded && <p className="formation-narrative">Everything they began, we carry forward.</p>}
      <header className="living-mosaic-top mosaic-return-row">
        <MosaicBackLink href={embedded ? "/#main-content" : "/"} label="Back to Timeline Story" />
        <SectionWordmark pageName="Living Mosaic" />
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
            : <span key={id} aria-disabled="true">{label} · In development</span>)}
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
              <div className="living-mosaic-contact-links">
                <a href={`mailto:${chapterEmail}?subject=SSN%20ACM-W%20Chapter%20Registration`} title={chapterEmail}>
                  <Mail aria-hidden="true" />
                  <span className="sr-only">{chapterEmail}</span>
                </a>
                {socialLinks.map(([label, href, icon]) => href && (
                  <a href={href} key={label} data-platform={label} title={label} target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {icon}
                    </svg>
                    <span className="sr-only">{label} (opens in a new tab)</span>
                  </a>
                ))}
              </div>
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
      </footer>
    </div>
  );
}
