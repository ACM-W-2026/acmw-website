import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FacetPageShell } from "@/components/layout/FacetPageShell";
import { ClippingReader } from "@/sections/editorial/ClippingReader";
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
// clipping supplies the article's title.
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

  // Clippings are numbered in publishing order (the oldest is No. 01).
  const all = await getArticles();
  const numberOf = (s: string) => all.length - all.findIndex((a) => a.slug === s);
  const others = all.filter((a) => a.slug !== article.slug).map((a) => ({ article: a, number: numberOf(a.slug) }));

  return <ClippingReader article={article} number={numberOf(article.slug)} others={others} />;
}

function ArticleSkeleton() {
  return (
    <div
      className="mx-auto h-[calc(100svh-12rem)] min-h-[480px] w-full max-w-[880px] animate-pulse rounded-[24px] bg-white/[0.03]"
      aria-busy="true"
      aria-label="Loading article"
    />
  );
}