import type { Metadata } from "next";
import { EventsSection } from "@/sections/events";

export const metadata: Metadata = {
  title: "Events & Experiences · SSN ACM-W",
  description:
    "Hackathons, contests, celebrations and workshops from the SSN ACM-W Student Chapter, including the YŪGO’26 national hackathon.",
};

export default function EventsPage() {
  return <EventsSection />;
}
