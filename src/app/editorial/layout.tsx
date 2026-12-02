import { Cormorant_Garamond, DM_Sans, JetBrains_Mono } from "next/font/google";
import { BackToLoom } from "@/sections/editorial/BackToLoom";

// Fonts from the handbook's typography direction (p. 7), matching the font
// names the chapter site's global styles use. Scoped to the editorial pages
// so they don't change anyone else's section.
const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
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
    <div
      className={`${display.variable} ${body.variable} ${mono.variable} min-h-screen bg-[#0D131C] font-[family-name:var(--font-editorial-body)] text-[#F5F8FA]`}
    >
      <div className="mx-auto max-w-6xl px-6 pt-6">
        <BackToLoom />
      </div>
      <main id="main-content">{children}</main>
    </div>
  );
}
