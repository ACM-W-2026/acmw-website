import { PROJECTS } from "../../data/acmwData";

interface ProjectSupplement { slug: string; color: string; repository?: string; paper?: string; features: string[] }
const supplements: Record<string, ProjectSupplement> = {
  "PROJ-01": { slug: "orderbook", color: "#65bdeb", repository: "https://github.com/gkavinrajanCodes/Orderbook", features: ["Buy / sell order matching", "Mutex-based concurrency", "Multiple financial order types"] },
  "PROJ-02": { slug: "iisy", color: "#f16ca6", repository: "https://github.com/gkavinrajanCodes/iisy", paper: "https://doi.org/10.1109/TNET.2024.3364757", features: ["Switch-resident classification", "Larger endpoint model", "Programmable P4 pipeline"] },
  "PROJ-03": { slug: "tcp-sniffer", color: "#65bdeb", repository: "https://github.com/gkavinrajanCodes/tcp-sniffer", features: ["Live raw-socket capture", "Port and protocol filters", "Offline .pcap analysis"] },
};

export const LAB_PROJECTS = PROJECTS.map(project => ({ ...project, ...(supplements[project.id] ?? { slug: project.id.toLowerCase(), color: "#65bdeb", features: [] }) }));

// One unit per stop; hold at each monitor before travelling to the next one.
export function journeySegment(progress: number, count: number) {
  const clamped = Math.max(0, Math.min(count - 1, progress));
  const from = Math.min(count - 2, Math.floor(clamped));
  const local = Math.max(0, Math.min(1, (clamped - from - 0.28) / 0.72));
  return { from, to: from + 1, blend: local * local * (3 - 2 * local) };
}
