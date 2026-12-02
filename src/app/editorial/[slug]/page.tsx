import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FacetPageShell } from "@/components/layout/FacetPageShell";
import { ArticleView } from "@/sections/editorial/ArticleView";
import { EDITORIAL_SHELL_FACET } from "@/sections/editorial/styles";
import { getArticleBySlug, getArticles } from "@/sections/editorial/data";

type Params = Promise<{ slug: string }>;

// Build one page per article ahead of time, e.g. /editorial/why-we-write
export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  return { title: article ? `${article.title} | SSN ACM-W` : "Article not found | SSN ACM-W" };
}

// The page shell renders instantly; the part that reads the URL streams in
// inside <Suspense>, as Next.js 16 recommends for instant navigation.
// The shared header is kept, but its big title block is hidden because the
// article supplies its own title.
export default function ArticlePage({ params }: { params: Params }) {
  return (
    <FacetPageShell facet={EDITORIAL_SHELL_FACET} showPageHeader={false}>
      <Suspense fallback={<ArticleSkeleton />}>
        <ArticleContent params={params} />
      </Suspense>
    </FacetPageShell>
  );
}

async function ArticleContent({ params }: { params: Params }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  // Up to two related articles: same category first, then the newest others.
  const others = (await getArticles()).filter((a) => a.slug !== article.slug);
  const related = [
    ...others.filter((a) => a.category === article.category),
    ...others.filter((a) => a.category !== article.category),
  ].slice(0, 2);

  return <ArticleView article={article} related={related} />;
}

function ArticleSkeleton() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse" aria-busy="true" aria-label="Loading article">
      <div className="h-3 w-24 rounded bg-white/10" />
      <div className="mt-10 h-10 w-3/4 rounded bg-white/10" />
      <div className="mt-4 h-3 w-1/3 rounded bg-white/10" />
      <div className="mt-8 aspect-[16/9] rounded-2xl bg-white/5" />
    </div>
  );
}
