import type { Metadata } from "next";
import ProjectsLab from "../../sections/projects/ProjectsLab";

export const metadata: Metadata = { title: "Projects & Research" };

export default function ProjectsPage() {
  return <ProjectsLab />;
}
