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
  { id: "editorial", label: "Gazette", lines: ["Gazette"],
    href: "/editorial", x: 821, y: 466, size: 45, arrow: [1007, 513],
    tint: ["#692c48", "#2a1829"] },
  { id: "about", label: "About ACM-W", lines: ["About ACM-W"],
    href: FACET_DEFINITIONS.about.route, x: 609, y: 391, size: 46, arrow: [609, 427],
    tint: ["#4d402c", "#211c25"], centered: true },
  { id: "team", label: "Our Team", lines: ["Our Team"],
    href: FACET_DEFINITIONS.team.route, x: 156, y: 498, size: 35, arrow: [433, 501],
    tint: ["#493568", "#241c36"] },
  { id: "cspathshala", label: "CSpathshala", lines: ["CSpathshala"],
    href: getPublicFacetRoute(FACET_DEFINITIONS.outreach), x: 617, y: 542, size: 34, arrow: [617, 580],
    tint: ["#175343", "#102a2c"], centered: true },
];

export const portraitPlacements = {
  events: { x: 37, y: 128, size: 23, arrow: [107, 174], artwork: "translate(-4 6) scale(.38)", reveal: [139, 165] },
  projects: { x: 236, y: 119, size: 23, arrow: [337, 147], artwork: "translate(-21 30) scale(.33)", reveal: [265, 151] },
  editorial: { x: 306, y: 324, size: 22, arrow: [347, 343], artwork: "translate(-66 95) scale(.36)", reveal: [274, 272] },
  about: { x: 207, y: 261, size: 26, arrow: [208, 280], artwork: "translate(-91 69) scale(.49)", reveal: [207, 217] },
  team: { x: 42, y: 328, size: 22, arrow: [100, 350], artwork: "translate(-10 150) scale(.34)", reveal: [145, 290] },
  cspathshala: { x: 201, y: 369, size: 22, arrow: [201, 400], artwork: "translate(-134 70) scale(.55)", reveal: [153, 304] },
} as const;
