import type { CSSProperties } from "react";

export const mosaicHues = {
  events: "#f765cb",
  projects: "#55c9ff",
  editorial: "#ff789e",
  about: "#f2c67d",
  team: "#cc97ff",
  cspathshala: "#60e2ae",
  "join-us": "#f2b594",
} as const;

export function mosaicSectionStyle(section: string): CSSProperties {
  const key = section === "outreach" ? "cspathshala" : section;
  const hue = Object.hasOwn(mosaicHues, key)
    ? mosaicHues[key as keyof typeof mosaicHues]
    : mosaicHues.about;
  return { "--mosaic-section-hue": hue } as CSSProperties;
}
