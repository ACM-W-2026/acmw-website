"use client";

import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUpRight, MoveUpRight } from "lucide-react";
import { LAB_PROJECTS } from "./labData";
import "./project-notes.css";

function PaperNote({ children, id, angle = 0, color, label }: { children: ReactNode; id: string; angle?: number; color: string; label: string }) {
  const paper = useRef<HTMLElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const animation = useRef<Animation | null>(null);
  const bounds = useRef<DOMRect | null>(null);
  useEffect(() => () => animation.current?.cancel(), []);
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rest = `perspective(1000px) rotateZ(${angle}deg)`;
  const settle = () => {
    gesture.current = null;
    const element = paper.current;
    if (!element) return;
    const from = getComputedStyle(element).transform;
    animation.current?.cancel();
    element.style.transform = rest;
    if (!reduced()) animation.current = element.animate([
      { transform: from },
      { transform: `perspective(1000px) rotateZ(${angle - 0.45}deg) rotateX(-0.6deg)`, offset: 0.58 },
      { transform: `perspective(1000px) rotateZ(${angle + 0.15}deg)`, offset: 0.8 },
      { transform: rest },
    ], { duration: 480, easing: "cubic-bezier(.2,.7,.3,1)" });
  };
  const press = (e: PointerEvent<HTMLElement>) => {
    if (reduced() || (e.target as HTMLElement).closest("a,button") || e.button !== 0) return;
    animation.current?.cancel();
    bounds.current = e.currentTarget.getBoundingClientRect();
    gesture.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.style.transform = `perspective(1000px) rotateZ(${angle + 0.5}deg) rotateX(1.4deg) translateY(-3px)`;
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    if (reduced()) return;
    const start = gesture.current;
    if (e.pointerType !== "mouse" && !start) return;
    if (e.pointerType !== "mouse" && start && Math.abs(e.clientY - start.y) > 10) { settle(); return; }
    const rect = bounds.current ?? e.currentTarget.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (e.clientX - rect.left) / rect.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (e.clientY - rect.top) / rect.height * 2 - 1));
    animation.current?.cancel();
    e.currentTarget.style.transform = `perspective(1000px) rotateZ(${angle + x * 0.7}deg) rotateX(${-y * 1.2}deg) rotateY(${x * 1.2}deg) translateY(-3px)`;
  };
  const lift = () => {
    const element = paper.current;
    if (!element || reduced()) return;
    animation.current?.cancel();
    animation.current = element.animate([
      { transform: rest },
      { transform: `perspective(1000px) rotateZ(${angle - 1.5}deg) rotateX(4deg) translateY(-8px)`, offset: 0.35 },
      { transform: `perspective(1000px) rotateZ(${angle + 0.4}deg) translateY(-1px)`, offset: 0.7 },
      { transform: rest },
    ], { duration: 650, easing: "cubic-bezier(.2,.7,.3,1)" });
  };
  return <article ref={paper} id={id} className="project-paper" style={{ "--paper-color": color, "--paper-angle": `${angle}deg` } as CSSProperties} onPointerEnter={e => { bounds.current = e.currentTarget.getBoundingClientRect(); }} onPointerDown={press} onPointerMove={move} onPointerUp={settle} onPointerCancel={settle} onPointerLeave={settle}>
    <span className="paper-tape" aria-hidden="true" />
    {children}
    <button className="paper-corner" aria-label={`Lift ${label} note`} onClick={lift}><MoveUpRight size={15} /><span className="sr-only">Lift paper</span></button>
  </article>;
}

export default function ProjectNotes() {
  return <div className="project-notes lab-flat-content">
    <PaperNote id="lab-heading" color="#eee3bb" angle={-0.65} label="Projects introduction">
      <h1>Projects &{" "}<br /><em>Research.</em></h1>
      <p className="paper-introduction">A few things we’re building,<br />and the ideas behind them.</p>
      <nav className="paper-contents" aria-label="Projects on this page">{LAB_PROJECTS.map(project => <a key={project.id} href={`#${project.slug}`}>{project.title}<ArrowDown size={17} /></a>)}</nav>
      <p className="paper-margin-note">Pull up a note. Take a closer look.</p>
    </PaperNote>
    {LAB_PROJECTS.map((project, index) => <PaperNote key={project.id} id={project.slug} color={["#d4e7ee", "#efd5df", "#e6e2bf"][index % 3]} angle={[0.65, -0.55, 0.4][index % 3]} label={project.title}>
      <h2>{project.title}</h2>
      <p className="paper-subtitle">{project.lead}</p>
      <p className="paper-description">{project.summary}</p>
      <h3>What it does</h3>
      <ul className="paper-features">{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
      <h3>Built with</h3>
      <p className="paper-technologies">{project.tags.join(" · ")}</p>
      <footer className="paper-links">{project.repository && <a href={project.repository} target="_blank" rel="noopener noreferrer">Explore the code<ArrowUpRight size={18} /></a>}{project.paper && <a href={project.paper} target="_blank" rel="noopener noreferrer">Read the paper<ArrowUpRight size={18} /></a>}</footer>
    </PaperNote>)}
    <p className="notes-end">SSN ACM-W · Ideas worth sharing.</p>
  </div>;
}
