import { Bodoni_Moda, DM_Sans, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "../events.css";
import { ColorField } from "./ColorField";

// Display: Bodoni Moda, a sharp high-contrast editorial serif (handbook p. 7
// asks for an expressive editorial serif). DM Sans for text.
const display = Bodoni_Moda({
  subsets: ["latin", "latin-ext"],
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

/**
 * `arrive`: play the short "settle" of the dot lattice on load. Used on the
 * /events landing, where visitors come in from the Loom, so the timeline's
 * starfield seems to carry over and settle into the page.
 */
export function EventsShell({ children, arrive = false }: { children: ReactNode; arrive?: boolean }) {
  return (
    <div className={`ev-root ${display.variable} ${sans.variable} ${mono.variable} relative isolate min-h-screen overflow-x-clip`} data-arrive={arrive || undefined}>
      <div aria-hidden className="ev-stars pointer-events-none fixed -inset-12 -z-20" />
      <ColorField />
      {children}
    </div>
  );
}
