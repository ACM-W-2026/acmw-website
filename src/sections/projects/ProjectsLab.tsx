"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUpRight, X } from "lucide-react";
import { ProjectVisual, BoardSketch } from "./ProjectVisual";
import ProjectDossier from "./ProjectDossier";
import { LAB_PROJECTS } from "./labData";
import "./projects-lab.css";

export default function ProjectsLab() {
  const host = useRef<HTMLDivElement>(null);
  const screens = useRef<HTMLDivElement>(null);
  const navigate = useRef<(index: number) => void>(() => {});
  const [active, setActive] = useState(0);
  const [selectedNote, setSelectedNote] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [retry, setRetry] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");

  useEffect(() => {
    if (reading) return;
    if (retry === 0 && matchMedia("(max-width: 700px)").matches) {
      setReading(true);
      return;
    }
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) { setStatus("fallback"); return; }
    let disposed = false;
    let destroy: (() => void) | undefined;
    const container = host.current;
    const onContextLost = () => { destroy?.(); destroy = undefined; setStatus("fallback"); };
    container?.addEventListener("lab-context-lost", onContextLost);
    const onMotion = () => { if (media.matches) { destroy?.(); destroy = undefined; setStatus("fallback"); } };
    media.addEventListener("change", onMotion);
    import("./createLab").then(({ createLab }) => {
      if (disposed || !host.current || !screens.current) return;
      try {
        const lab = createLab(host.current, screens.current, (index) => setActive(index));
        destroy = lab.dispose;
        navigate.current = lab.goTo;
        setStatus("ready");
        const slug = location.hash.slice(1).replace("proj-", "").toLowerCase();
        const project = LAB_PROJECTS.findIndex(p => p.slug === slug || p.id.toLowerCase() === slug);
        if (project >= 0) lab.goTo(project + 1, true);
      } catch (error) {
        console.warn("The 3D lab is unavailable; showing the project collection.", error);
        setStatus("fallback");
      }
    }).catch(() => { if (!disposed) setStatus("fallback"); });
    return () => { disposed = true; destroy?.(); container?.removeEventListener("lab-context-lost", onContextLost); media.removeEventListener("change", onMotion); navigate.current = () => {}; };
  }, [reading, retry]);

  const goTo = (index: number) => navigate.current(index);
  const flat = reading || status === "fallback";
  const BoardHeading = flat ? "div" : "h1";
  useEffect(() => {
    if (!flat) return;
    const notes = [...document.querySelectorAll<HTMLElement>(".dossier-section")];
    const updateActive = () => {
      let current = 0;
      notes.forEach((note, index) => { if (note.getBoundingClientRect().top <= innerHeight * 0.4) current = index; });
      setActive(current);
    };
    let observer: IntersectionObserver;
    const observe = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(updateActive, { rootMargin: `-${Math.round(innerHeight * 0.39)}px 0px -${Math.round(innerHeight * 0.6)}px 0px` });
      notes.forEach(note => observer.observe(note));
      updateActive();
    };
    observe();
    window.addEventListener("resize", observe);
    const slug = location.hash.slice(1).replace("proj-", "").toLowerCase();
    const project = LAB_PROJECTS.find(p => p.slug === slug || p.id.toLowerCase() === slug);
    const frame = requestAnimationFrame(() => {
      if (project) document.getElementById(project.slug)?.scrollIntoView({ behavior: "instant" });
      updateActive();
    });
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("resize", observe); };
  }, [flat]);

  return (
    <main id="main-content" className={`projects-lab ${flat ? "lab-reading" : ""}`} data-testid="projects-lab" data-station={active}>
      <header className="lab-toolbar">
        <Link className="lab-wordmark" href="/home">SSN ACM-W <span>/ Projects & Research</span></Link>
        <Link className="lab-control" href="/home"><ArrowLeft size={15} /> Back to Loom</Link>
      </header>

      {!flat && <>
        <div className="lab-viewport" ref={host} aria-label="Three-dimensional project laboratory" />
        {status === "loading" && <div className="lab-loading" role="status"><span /> Opening the lab…</div>}
        <div className="lab-bottom"><div><span className="lab-live-dot" /> {active === 0 ? "The project laboratory" : LAB_PROJECTS[active - 1]?.title}</div><p><ArrowDown size={14} /> Scroll to explore · choose a project to travel</p><button onClick={() => setReading(true)}>Reading view <ArrowUpRight size={14} /></button></div>

      </>}

      <nav id="lab-project-index" style={{ backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }} className="lab-rail" aria-label="Project index">{["Projects", ...LAB_PROJECTS.map(p => p.title)].map((title, i) => <button key={title} aria-label={`Travel to ${title}`} aria-current={active === i ? "location" : undefined} onClick={() => flat ? document.getElementById(i === 0 ? "lab-heading" : LAB_PROJECTS[i - 1].slug)?.scrollIntoView() : goTo(i)}><span /><b>{title}</b></button>)}</nav>

      {flat && <ProjectDossier />}
      <div className="lab-screen-source" ref={screens} hidden={flat}>
        <section className="lab-blackboard" data-lab-screen="board" id={flat ? undefined : "lab-heading"}>
          <div className="board-rule"><span>SSN ACM-W</span><span>COMPUTER LAB</span></div>
          <div className="board-pinned-diagram"><span className="board-magnet" /><BoardSketch /><span className="board-sketch-caption">Ideas → things that work</span></div>
          <BoardHeading>Projects &{" "}<br /><em>Research.</em></BoardHeading>
          <p>A room for things we build.<br />Choose a project. Take a closer look.</p>
          <div className="board-projects">{LAB_PROJECTS.map((p, i) => <button key={p.id} className={selectedNote === p.slug ? "note-selected" : ""} onClick={() => { setSelectedNote(p.slug); if (flat) document.getElementById(p.slug)?.scrollIntoView(); else goTo(i + 1); }}><span>0{i + 1}</span>{p.title}<ArrowUpRight size={22} /></button>)}</div>
          <div className="board-foot"><span>{LAB_PROJECTS.length} projects on the workbench</span><span>↓ Explore the room</span></div>
        </section>
        {LAB_PROJECTS.map((p, i) => <article key={p.id} id={flat ? undefined : p.slug} className="lab-project-screen" data-lab-screen={p.slug} style={{ "--station-color": p.color } as React.CSSProperties}>
          <div className="screen-titlebar"><span className="screen-window-dots" aria-hidden="true"><i /><i /><i /></span><span>acmw / {p.slug}</span><span className="screen-connection"><i /> STATION 0{i + 1}</span></div>
          <div className="screen-body">
            <div className="screen-project-heading"><span>{p.category}</span><span>0{i + 1} / 0{LAB_PROJECTS.length}</span></div>
            <h2>{p.title}</h2><p className="screen-subtitle">{p.lead}</p>
            <div className="project-workspace"><div className="project-copy">
            <p className="screen-description">{p.summary}</p>
            <ul className="screen-features">{p.features.map(f => <li key={f}>{f}</li>)}</ul>
            <div className="screen-tags">{p.tags.map(t => <span key={t}>{t}</span>)}</div>
            <footer>{p.repository && <a href={p.repository} target="_blank" rel="noopener noreferrer">View repository <ArrowUpRight size={17} /></a>}{p.paper && <a href={p.paper} target="_blank" rel="noopener noreferrer">Read paper <ArrowUpRight size={17} /></a>}</footer>
            </div><ProjectVisual slug={p.slug} /></div>
          </div>
        </article>)}
      </div>
      {flat && <button className="lab-control lab-return" onClick={() => { setStatus("loading"); setReading(false); setRetry(n => n + 1); window.scrollTo({ top: 0, behavior: "instant" }); }}><X size={14} /> Return to 3D lab</button>}
    </main>
  );
}
