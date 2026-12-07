import type { Metadata } from "next";
import { FacetPage } from "../../components/pages/FacetPage";

export const metadata: Metadata = { title: "Outreach & CSpathshala" };

export default function OutreachPage() {
  return <FacetPage facetId="outreach" />;
}
