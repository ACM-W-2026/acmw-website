import { Cormorant_Garamond, DM_Sans, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "../events.css";
import { ColorField } from "./ColorField";

// Handbook p. 7: Cormorant Garamond for display (the handbook's named
// candidate, and what the timeline/mosaic branch uses), DM Sans for text.
const display = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--ev-font-display",
  display: "swap",
});

const sans = DM_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--ev-font-sans",
  display: "swap",
});

// Small uppercase labels, matching the monospace voice used across the site.
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--ev-font-mono",
  display: "swap",
});

export function EventsShell({ children }: { children: ReactNode }) {
  return (
    <div className={`ev-root ${display.variable} ${sans.variable} ${mono.variable} relative isolate min-h-screen overflow-x-clip`}>
      <ColorField />
      {children}
    </div>
  );
}
