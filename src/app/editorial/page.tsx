import type { Metadata } from "next";
import { EditorialSection } from "@/sections/editorial/EditorialSection";
import { getArticles, getGazetteIssues } from "@/sections/editorial/data";

export const metadata: Metadata = {
  title: "Editorial & Gazette | SSN ACM-W",
  description: "Blogs, editorials, chapter articles and the monthly Gazette from SSN ACM-W.",
};

export default async function EditorialPage() {
  const [articles, gazetteIssues] = await Promise.all([getArticles(), getGazetteIssues()]);
  return <EditorialSection articles={articles} gazetteIssues={gazetteIssues} />;
}
