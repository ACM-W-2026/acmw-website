import "@/components/mosaic/mosaic.css";
import { MosaicHomePage } from "../components/pages/MosaicHomePage";
import { TimelinePage } from "../components/pages/TimelinePage";

export default function Page() {
  return <TimelinePage mosaic={<MosaicHomePage embedded />} />;
}
