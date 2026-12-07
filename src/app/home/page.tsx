import type { Metadata } from "next";
import "@/components/mosaic/mosaic.css";
import { MosaicArrival } from "@/components/mosaic/MosaicArrival";
import { MosaicHomePage } from "../../components/pages/MosaicHomePage";

export const metadata: Metadata = { title: "Chapter Living Mosaic" };

export default function HomePage() {
  return <><MosaicArrival /><MosaicHomePage /></>;
}
