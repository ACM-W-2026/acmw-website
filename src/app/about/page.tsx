import type { Metadata } from "next";
import { AboutSection } from "@/sections/about/AboutSection";

export const metadata: Metadata = {
  title: "About ACM-W · SSN ACM-W Student Chapter",
  description: "Meet the SSN ACM-W Student Chapter, from its roots in the global women in computing movement to its work at SSN.",
};

export default function AboutPage() {
  return <AboutSection />;
}
