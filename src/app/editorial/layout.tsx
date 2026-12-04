import { Cormorant_Garamond, DM_Sans, JetBrains_Mono } from "next/font/google";
import "@/sections/editorial/editorial.css";

// Fonts from the handbook's typography direction (p. 7), scoped to the
// editorial pages. The header, navigation and footer come from the shared
// FacetPageShell used by every chapter page (see the page files).
const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-editorial-display",
});

const body = DM_Sans({
  subsets: ["latin"],
  variable: "--font-editorial-body",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-editorial-mono",
});

export default function EditorialLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${display.variable} ${body.variable} ${mono.variable} font-[family-name:var(--font-editorial-body)] [font-variant-numeric:lining-nums]`}>
      {children}
    </div>
  );
}
