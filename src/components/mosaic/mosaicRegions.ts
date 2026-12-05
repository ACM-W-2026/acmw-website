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
    tint: ["#4b243d", "#171924"] },
  { id: "projects", label: "Projects & Research", lines: ["Projects &", "Research"],
    href: FACET_DEFINITIONS.projects.route, x: 958, y: 248, size: 44, arrow: [1139, 285],
    tint: ["#244455", "#121d27"] },
  { id: "editorial", label: "Editorial & Gazette", lines: ["Editorial &", "Gazette"],
    href: "/editorial", x: 821, y: 466, size: 45, arrow: [1007, 513],
    tint: ["#482737", "#231922"] },
  { id: "about", label: "About ACM-W", lines: ["About ACM-W"],
    href: FACET_DEFINITIONS.about.route, x: 609, y: 391, size: 46, arrow: [609, 427],
    tint: ["#263b46", "#191b23"], centered: true },
  { id: "team", label: "Team & Leadership", lines: ["Team & Leadership"],
    href: FACET_DEFINITIONS.team.route, x: 156, y: 498, size: 35, arrow: [433, 501],
    tint: ["#353745", "#22212b"] },
  { id: "cspathshala", label: "CSpathshala", lines: ["CSpathshala"],
    href: getPublicFacetRoute(FACET_DEFINITIONS.outreach), x: 617, y: 542, size: 34, arrow: [617, 580],
    tint: ["#253e3f", "#1a242a"], centered: true },
];
