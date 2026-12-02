import Link from "next/link";
import type { Article } from "./types";
import { formatDate } from "./format";
import { ArticleCover } from "./Covers";
import { CornerBrackets } from "./CornerBrackets";
import { SampleBadge } from "./SampleBadge";
import { CATEGORY_COLOURS, cardSurface, displayFont, eyebrow, focusRing, monoFont } from "./styles";

export function ArticleCard({ article, large = false }: { article: Article; large?: boolean }) {
  const colour = CATEGORY_COLOURS[article.category];
  return (
    <article className={`group flex flex-col ${cardSurface} ${large ? "md:flex-row" : ""}`}>
      <CornerBrackets />
      <ArticleCover
        article={article}
        className={large ? "aspect-[16/9] md:aspect-auto md:w-1/2" : "aspect-[16/9]"}
      />
      <div className={`flex flex-1 flex-col p-5 ${large ? "md:p-8" : ""}`}>
        <div className="flex items-center justify-between gap-3">
          <span className={`${eyebrow} flex items-center gap-1.5`} style={{ color: colour }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: colour }} />
            {article.category}
          </span>
          {article.isSample && <SampleBadge />}
        </div>
        <h3 className={`${displayFont} mt-3 font-semibold leading-snug text-white ${large ? "text-3xl md:text-4xl" : "text-2xl"}`}>
          {/* The link covers the whole card via the ::after overlay */}
          <Link
            href={`/editorial/${article.slug}`}
            className={`rounded after:absolute after:inset-0 after:content-[''] ${focusRing}`}
          >
            {article.title}
          </Link>
        </h3>
        <p className={`mt-3 text-[15px] leading-relaxed text-[#F5F8FA]/70 ${large ? "line-clamp-3" : "line-clamp-2"}`}>
          {article.body[0]}
        </p>
        <p className={`${monoFont} mt-auto pt-5 text-xs text-[#F5F8FA]/50`}>
          {article.author} · <time dateTime={article.publishDate}>{formatDate(article.publishDate)}</time>
        </p>
      </div>
    </article>
  );
}
