import type { Metadata } from "next";
import "@/components/mosaic/mosaic.css";
import { MosaicHomePage } from "../components/pages/MosaicHomePage";
import { TimelinePage } from "../components/pages/TimelinePage";

export const metadata: Metadata = { title: "The Thread We Carry | SSN ACM-W" };

export default function Page() {
  return <TimelinePage mosaic={<MosaicHomePage embedded />} />;
}
