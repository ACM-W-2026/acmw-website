/**
 * One icon set for the section: 20px grid, 1.5px stroke, round caps.
 * Decorative by default (aria-hidden); pair with visible or sr-only text.
 */
const PATHS = {
  "arrow-right": "M4 10h12M11 5l5 5-5 5",
  "arrow-left": "M16 10H4M9 5l-5 5 5 5",
  "arrow-up-right": "M6 14l8-8M7 6h7v7",
  download: "M10 3v10m0 0-4-4m4 4 4-4M4 16h12",
  link: "M8.5 11.5l3-3M9 6l1.2-1.2a3 3 0 014.2 4.2L13.2 10M11 14l-1.2 1.2a3 3 0 01-4.2-4.2L6.8 10",
  check: "M4 10.5l4 4 8-9",
  clock: "M10 17a7 7 0 100-14 7 7 0 000 14zM10 6v4l2.5 2",
  pin: "M10 17s5-4.6 5-8.5a5 5 0 00-10 0C5 12.4 10 17 10 17zM10 10.2a1.7 1.7 0 100-3.4 1.7 1.7 0 000 3.4z",
  people: "M7.5 9.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM2.5 16c.4-2.6 2.4-4 5-4s4.6 1.4 5 4M13 4.8a2.4 2.4 0 010 4.6M14.5 12.2c1.6.4 2.7 1.7 3 3.8",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 18, className = "" }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 20 20" fill="none" className={`shrink-0 ${className}`}>
      <path d={PATHS[name]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
