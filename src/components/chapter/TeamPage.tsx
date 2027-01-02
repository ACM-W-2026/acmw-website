"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowUpRight, ChevronDown } from "lucide-react";
import { mosaicSectionStyle } from "@/data/mosaicPalette";
import { SectionWordmark } from "@/components/layout/SectionWordmark";
import { MosaicBackLink } from "@/components/layout/MosaicBackLink";
import { CHAPTER_TENURES, DEFAULT_CHAPTER_TENURE_ID } from "@/data/chapterTeam";
import { FACULTY_COORDINATOR } from "@/data/acmwData";
import CouncilSection from "./CouncilSection";
import FacultySpotlight from "./FacultySpotlight";
import { drawBand, thread } from "./loom";
import "./team.css";

const approved = CHAPTER_TENURES.filter(
  (t) => t.publicationStatus === "approved",
).sort((a, b) => a.displayOrder - b.displayOrder);
const tenure =
  approved.find((t) => t.id === DEFAULT_CHAPTER_TENURE_ID) ?? approved[0];
const groups = [...(tenure?.verticals ?? [])].sort(
  (a, b) => a.displayOrder - b.displayOrder,
);
const rows = Math.ceil(groups.length / 2);
const faculty = "faculty-coordinator";
const groupName = (name: string) =>
  name.replace(/^Office Bearers – (.*)s$/, "$1 Office Bearers");

function Weave({
  active,
  highlight,
  choose,
  preview,
}: {
  active: number;
  highlight: number;
  choose: (id: string) => void;
  preview: (i: number) => void;
}) {
  const art = useRef<HTMLDivElement>(null);
  const hits = useRef<ReturnType<typeof drawBand>[]>([]);
  useEffect(() => {
    const layers = art.current!.querySelectorAll("canvas");
    const width = Math.max(
      800,
      Math.min(1440, Math.ceil(art.current!.clientWidth * 2)),
    );
    hits.current = Array.from(layers, (canvas, i) => {
      canvas.width = width;
      canvas.height = Math.round((width * 540) / 800);
      return drawBand(canvas, i, rows);
    });
  }, []);
  function hit(
    e: React.PointerEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>,
  ) {
    const bounds = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - bounds.left) / bounds.width,
      y = (e.clientY - bounds.top) / bounds.height;
    for (let i = hits.current.length - 1; i >= 0; i--) {
      if (hits.current[i]?.(x * 800, y * 540)) return i;
    }
    return -1;
  }
  return (
    <div
      ref={art}
      aria-hidden="true"
      className="loom-art"
      onPointerLeave={() => preview(-1)}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") preview(hit(e));
      }}
      onClick={(e) => {
        const i = hit(e);
        if (i >= 0) choose(groups[i].id);
      }}
    >
      {groups.map((group, i) => (
        <canvas
          key={group.id}
          className={active === i ? "drawn" : highlight === i ? "lit" : ""}
          style={{ "--pull": i < rows ? "-90%" : "90%" } as CSSProperties}
        />
      ))}
    </div>
  );
}

export default function TeamPage() {
  const [selected, setSelected] = useState("");
  const [hover, setHover] = useState(-1);
  const opener = useRef("");
  const title = useRef<HTMLHeadingElement>(null);
  const index = groups.findIndex((g) => g.id === selected);
  const group = groups[index];
  const open = !!group || selected === faculty;
  const accent = thread(index < 0 ? 0 : index);
  useEffect(() => {
    function read() {
      const id = location.hash.slice(1);
      if (id === "main-content") return;
      setSelected(id === faculty || groups.some((g) => g.id === id) ? id : "");
      setHover(-1);
    }
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  useEffect(() => {
    if (open) {
      opener.current = selected;
      title.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (opener.current) {
      document
        .getElementById("open-" + opener.current)
        ?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [selected, open]);
  function choose(id: string) {
    const url = location.pathname + location.search + (id ? "#" + id : "");
    if (open && !id && history.state?.fromWeave) {
      history.back();
      return;
    }
    if (open)
      history.replaceState({ fromWeave: history.state?.fromWeave }, "", url);
    else history.pushState({ fromWeave: true }, "", url);
    setHover(-1);
    setSelected(id);
  }
  return (
    <div
      className="woven-team"
      style={
        {
          ...mosaicSectionStyle("team"),
          "--accent": accent,
          "--rows": rows,
        } as CSSProperties
      }
      data-open={open}
      data-preview={hover >= 0}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") choose("");
      }}
    >
      <div
        className="chapter-stars fixed inset-0 pointer-events-none"
        aria-hidden="true"
      />
      <header className="mosaic-return-row">
        <MosaicBackLink />
        <SectionWordmark pageName="The Team" />
      </header>
      <main id="main-content">
        <div className="loom-opening" inert={open}>
          <div className="loom-title">
            <p>{tenure?.label}</p>
            <h1>The Team</h1>
            <em>Behind every thread, a person.</em>
          </div>
          <div className="loom-stage">
            <Weave
              active={index}
              highlight={hover}
              choose={choose}
              preview={setHover}
            />
            {groups.map((g, i) => (
              <button
                key={g.id}
                className="loom-label"
                id={"open-" + g.id}
                data-side={i < rows ? "left" : "right"}
                data-row={(i % rows) + 1}
                data-lit={i === hover}
                data-vertical-id={g.id}
                style={
                  {
                    "--row": (i % rows) + 1,
                    "--dye": thread(i),
                  } as CSSProperties
                }
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(-1)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(-1)}
                onClick={() => choose(g.id)}
              >
                {groupName(g.name)}
                <span className="loom-count">
                  <span aria-hidden="true">
                    {g.members.map((m) => (
                      <i key={m.id} />
                    ))}
                  </span>
                  {String(g.members.length).padStart(2, "0")}{" "}
                  <span className="sr-only">students</span>
                </span>
              </button>
            ))}
          </div>
          <button
            id={"open-" + faculty}
            className="loom-faculty"
            onClick={() => choose(faculty)}
          >
            <span>{FACULTY_COORDINATOR.title}</span>
            {FACULTY_COORDINATOR.name}
            <ArrowUpRight size={17} />
          </button>
        </div>
        {open && (
          <div className="loom-detail">
            <div className="loom-tools">
              <button onClick={() => choose("")}>
                <ArrowLeft size={17} /> All teams
              </button>
              <label>
                Switch team <ChevronDown size={16} />
                <select
                  aria-label="Switch team"
                  value={selected}
                  onChange={(e) => choose(e.target.value)}
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {groupName(g.name)}
                    </option>
                  ))}
                  <option value={faculty}>{FACULTY_COORDINATOR.title}</option>
                </select>
              </label>
            </div>
            <div key={selected} className="loom-feature">
              <p>{tenure.label}</p>
              <h2 tabIndex={-1} ref={title}>
                {group ? groupName(group.name) : FACULTY_COORDINATOR.title}
              </h2>
              <svg
                className="loom-seam"
                viewBox="0 0 1000 52"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {Array.from({ length: 13 }, (_, i) => (
                  <path
                    key={i}
                    d={`M0 26 Q165 ${i * 4} 320 26 T640 26 T1000 26`}
                  />
                ))}
              </svg>
              {group ? <CouncilSection group={group} /> : <FacultySpotlight />}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
