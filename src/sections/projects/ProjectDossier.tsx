import { ArrowDown, ArrowUpRight } from "lucide-react";
import { LAB_PROJECTS } from "./labData";
import { ProjectVisual } from "./ProjectVisual";
import DossierThread from "./DossierThread";
import "./project-dossier.css";

export default function ProjectDossier() {
  return <div className="project-dossier-page lab-flat-content">
    <DossierThread />
    <section className="dossier-section dossier-intro" id="lab-heading">
      <div className="dossier-drawing" aria-hidden="true"><svg viewBox="0 0 360 180"><path d="M0 150H80L160 70H250L320 0M40 180V130L130 40H240L280 0M180 180V130L260 50H360"/><circle cx="160" cy="70" r="5"/><circle cx="260" cy="50" r="5"/></svg></div>
      <h1>Projects &{" "}<br />Research.</h1>
      <p>Order books. Programmable networks.<br />A closer look at the systems we build.</p>
      <nav className="dossier-contents" aria-label="Projects on this page">{LAB_PROJECTS.map(p => <a key={p.id} href={`#${p.slug}`}>{p.title}<ArrowDown size={15}/></a>)}</nav>
    </section>
    {LAB_PROJECTS.map(project => <article id={project.slug} key={project.id} className={`dossier-section dossier-${project.slug}`}>
      <header className="dossier-project-title"><h2>{project.title}</h2><p>{project.lead}</p></header>
      <div className="dossier-project-body">
        <div className="dossier-description"><p>{project.summary}</p><p className="dossier-category">{project.category}</p></div>
        <figure className="dossier-figure"><ProjectVisual slug={project.slug}/></figure>
        <div className="dossier-project-detail"><h3>Inside the project</h3><ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul><p className="dossier-technologies">{project.tags.join(" / ")}</p>
          <footer>{project.repository && <a href={project.repository} target="_blank" rel="noopener noreferrer">Explore the code<ArrowUpRight size={17}/></a>}{project.paper && <a href={project.paper} target="_blank" rel="noopener noreferrer">Read the paper<ArrowUpRight size={17}/></a>}</footer>
        </div>
      </div>
    </article>)}
    <p className="dossier-end">SSN ACM-W · Projects & Research</p>
  </div>;
}
