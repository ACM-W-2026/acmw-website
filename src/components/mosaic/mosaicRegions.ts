import { FACET_DEFINITIONS, getPublicFacetRoute } from "@/data/facets";
import type { cellPaths } from "./mosaicGeometry";

export interface MosaicRegion {
  id: keyof typeof cellPaths;
  label: string;
  lines: string[];
  href: string | null;
  x: number;
  y: number;
  size: number;
  arrow: [number, number];
  tint: [string, string];
  centered?: boolean;
}

export const mosaicRegions: MosaicRegion[] = [
  { id: "events", label: "Events & Experiences", lines: ["Events &", "Experiences"],
    href: FACET_DEFINITIONS.events.route, x: 98, y: 266, size: 48, arrow: [335, 305],
    tint: ["#67264e", "#23142d"] },
  { id: "projects", label: "Projects & Research", lines: ["Projects &", "Research"],
    href: FACET_DEFINITIONS.projects.route, x: 958, y: 248, size: 44, arrow: [1139, 285],
    tint: ["#174b70", "#0c2039"] },
  { id: "editorial", label: "Editorial & Gazette", lines: ["Editorial &", "Gazette"],
    href: "/editorial", x: 821, y: 466, size: 45, arrow: [1007, 513],
    tint: ["#692c48", "#2a1829"] },
  { id: "about", label: "About ACM-W", lines: ["About ACM-W"],
    href: FACET_DEFINITIONS.about.route, x: 609, y: 391, size: 46, arrow: [609, 427],
    tint: ["#4d402c", "#211c25"], centered: true },
  { id: "team", label: "Team & Leadership", lines: ["Team & Leadership"],
    href: FACET_DEFINITIONS.team.route, x: 156, y: 498, size: 35, arrow: [433, 501],
    tint: ["#493568", "#241c36"] },
  { id: "cspathshala", label: "CSpathshala", lines: ["CSpathshala"],
    href: getPublicFacetRoute(FACET_DEFINITIONS.outreach), x: 617, y: 542, size: 34, arrow: [617, 580],
    tint: ["#175343", "#102a2c"], centered: true },
];
