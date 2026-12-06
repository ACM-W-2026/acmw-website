import { JOIN_US_ROUTE } from "@/data/facets";
import { permanentRedirect } from "next/navigation";

export default function LegacyJoinUsPage() {
  permanentRedirect(JOIN_US_ROUTE);
}
