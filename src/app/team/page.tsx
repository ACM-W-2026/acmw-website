import type { Metadata } from "next";
import TeamPage from "../../components/chapter/TeamPage";

export const metadata: Metadata = { title: "Our Team" };

export default function TeamRoute() {
  return <TeamPage />;
}
