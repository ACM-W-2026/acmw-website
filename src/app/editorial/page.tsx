import type { Metadata } from "next";
import { FacetPageShell } from "@/components/layout/FacetPageShell";
import { EditorialSection } from "@/sections/editorial/EditorialSection";
import { EDITORIAL_SHELL_FACET } from "@/sections/editorial/styles";
import { getArticles, getGazetteIssues } from "@/sections/editorial/data";

export const metadata: Metadata = {
  title: "Editorial & Gazette | SSN ACM-W",
  description: "Blogs, editorials, chapter articles and the monthly Gazette from SSN ACM-W.",
};

export default async function EditorialPage() {
  const [articles, gazetteIssues] = await Promise.all([getArticles(), getGazetteIssues()]);
  return (
    <FacetPageShell facet={EDITORIAL_SHELL_FACET} showPageHeader={false} mosaicOnly>
      <EditorialSection articles={articles} gazetteIssues={gazetteIssues} />
    </FacetPageShell>
  );
}
