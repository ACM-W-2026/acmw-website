import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Bodoni_Moda, JetBrains_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { MosaicBackLink } from "@/components/layout/MosaicBackLink";
import { SectionWordmark } from "@/components/layout/SectionWordmark";
import { CHAPTER_INFO } from "@/data/acmwData";
import { activities, milestones, photos, type AboutPhoto } from "./aboutData";
import { AboutThread } from "./AboutThread";
import "./about.css";

// Match the Events shell's display and metadata faces. DM Sans comes from the root.
const display = Bodoni_Moda({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--about-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--about-mono", display: "swap" });

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="about-eyebrow">{children}</p>;
}

function StoryLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="about-link" href={href}>{children}<ArrowUpRight aria-hidden size={15} /></Link>;
}

function StoryPhoto({ photo, frame, sizes }: { photo: AboutPhoto; frame: string; sizes: string }) {
  return (
    <figure className={`about-photo about-photo--${frame}`} data-about-photo={frame}>
      <div className="about-photo-inner">
        {photo.src && photo.alt ? (
          <Image fill src={photo.src} alt={photo.alt} sizes={sizes} style={{ objectPosition: photo.position }} />
        ) : (
          <span className="about-photo-placeholder">
            <span>{photo.label}</span>
            <small>Photo placeholder</small>
          </span>
        )}
      </div>
    </figure>
  );
}

export function AboutSection() {
  const charter = CHAPTER_INFO.charter.replace("Charter ", "");
  return (
    <main id="main-content" className={`about-page ${display.variable} ${mono.variable}`}>
      <div className="chapter-stars about-stars" aria-hidden="true" />
      <AboutThread />
      <header className="about-header">
        <div className="mosaic-return-row">
          <MosaicBackLink />
          <SectionWordmark pageName="About ACM-W" />
        </div>
      </header>

      <section className="about-hero about-inner" aria-labelledby="about-title" data-about-section="hero">
        <Eyebrow>About our chapter</Eyebrow>
        <h1 id="about-title">Advancing women.<br /><em>Advancing computing.</em></h1>
        <p className="about-intro">A student-led community at SSN, supporting, celebrating and advocating for women in computing.</p>
        <p className="about-identity">Est. {CHAPTER_INFO.established} <span aria-hidden="true">·</span> {CHAPTER_INFO.charter}</p>
      </section>

      <section className="about-history about-inner" aria-labelledby="global-movement" data-about-section="history">
        <div className="about-history-intro">
          <h2 id="global-movement">A global<br />{" "}movement.</h2>
          <p>From a global computing society to our campus.</p>
        </div>
        <div className="about-history-line">
          <svg viewBox="0 0 800 42" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <defs><linearGradient id="about-history-colors">
              <stop stopColor="#79d6ee" /><stop offset=".37" stopColor="#ef88b2" /><stop offset=".63" stopColor="#80d5ee" /><stop offset="1" stopColor="#f493b7" />
            </linearGradient></defs>
            <path d="M0 27 Q50 11 100 15 C180 1 214 29 300 15 S424 1 500 15 S617 29 700 15 Q759 6 800 22" stroke="url(#about-history-colors)" />
          </svg>
          <ol>
            {milestones.map(({ year, name, description, source }) => (
              <li key={year}>
                <span className="about-knot" aria-hidden="true" />
                <span className="about-year">{year}</span>
                <a href={source}>{name}</a>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="about-campus about-inner about-split" aria-labelledby="rooted-at-ssn" data-about-section="campus">
        <StoryPhoto photo={photos.campus} frame="campus" sizes="(max-width: 760px) 90vw, 48vw" />
        <div className="about-copy">
          <Eyebrow>Our home</Eyebrow>
          <h2 id="rooted-at-ssn">Rooted at SSN.</h2>
          <p>SSN College of Engineering in Kalavakkam is our chapter’s home. Its engineering programmes, research and student clubs shape the work we do on campus.</p>
        </div>
      </section>

      <section className="about-origins about-inner" aria-labelledby="our-beginning" data-about-section="origins">
        <div className="about-origins-grid">
          <div className="about-copy">
            <Eyebrow>Our beginning</Eyebrow>
            <h2 id="our-beginning"><time dateTime="2018-02-28">28 February 2018.</time></h2>
            <p className="about-deck">The start of our chapter.</p>
            <p>SSN launched its chapter on 28 February with Rashmi Mohan’s talk on computer vision in industry. Founding sponsor K. Madheswari welcomed students, and CSE head Dr. Chitra Babu introduced ACM’s student opportunities. The chapter’s first hands-on machine learning workshop followed in March.</p>
          </div>
          <div className="about-origin-strip">
            <StoryPhoto photo={photos.inauguration} frame="inauguration" sizes="(max-width: 760px) 30vw, 18vw" />
            <StoryPhoto photo={photos.gathering} frame="gathering" sizes="(max-width: 760px) 30vw, 18vw" />
            <StoryPhoto photo={photos.earlySession} frame="early" sizes="(max-width: 760px) 30vw, 18vw" />
          </div>
        </div>
        <dl className="about-chapter-facts">
          <div><dt>Official charter</dt><dd>{charter}</dd></div>
          <div><dt>Established</dt><dd>{CHAPTER_INFO.established}</dd></div>
          <div><dt>Faculty coordinator</dt><dd>{CHAPTER_INFO.facultyCoordinator.name}</dd></div>
        </dl>
      </section>

      <div className="about-thread-gap" aria-hidden="true" />

      <section className="about-activities about-inner" aria-labelledby="what-we-do" data-about-section="activities">
        <h2 className="about-eyebrow" id="what-we-do">What we do</h2>
        <div className="about-activities-grid">
          {activities.map(({ id, title, description, link, href }) => (
            <article key={id}>
              <h3>{title}</h3>
              <p>{description}</p>
              <StoryPhoto photo={photos[id]} frame={id} sizes="(max-width: 760px) 90vw, 30vw" />
              <StoryLink href={href}>{link}</StoryLink>
            </article>
          ))}
        </div>
      </section>

      <div className="about-thread-gap" aria-hidden="true" />

      <section className="about-community about-inner about-split" aria-labelledby="our-community" data-about-section="community">
        <StoryPhoto photo={photos.community} frame="community" sizes="(max-width: 760px) 90vw, 48vw" />
        <div className="about-copy">
          <Eyebrow>Our community</Eyebrow>
          <h2 id="our-community">Behind every thread,<br />a person.</h2>
          <p>Students build this chapter, guided by faculty and brought together by a shared curiosity for computing.</p>
          <StoryLink href="/team">Meet our team</StoryLink>
        </div>
      </section>

      <section className="about-closing about-inner" aria-labelledby="story-continues" data-about-section="closing">
        <h2 id="story-continues">The story continues with us.</h2>
        <div>
          <Link className="about-link" href="/home">Return to the Living Mosaic <ArrowRight aria-hidden size={16} /></Link>
          <Link className="about-link" href="/home#join-us">Become part of the chapter <ArrowRight aria-hidden size={16} /></Link>
        </div>
      </section>
    </main>
  );
}
