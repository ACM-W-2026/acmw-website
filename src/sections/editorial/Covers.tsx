import Image from "next/image";
import type { Article, GazetteIssue } from "./types";
import { CATEGORY_COLOURS, ROSE, displayFont, monoFont } from "./styles";

// Covers show the real image when one exists, otherwise a styled placeholder
// (decorative, so hidden from screen readers).

export function ArticleCover({ article, className = "" }: { article: Article; className?: string }) {
  const colour = CATEGORY_COLOURS[article.category];
  if (article.cover) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image src={article.cover.src} alt={article.cover.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className={`relative flex items-end overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(ellipse at 20% 20%, ${colour}40, transparent 60%), linear-gradient(135deg, #1A1823, #0D131C)`,
      }}
    >
      {/* Ruled "text" lines suggest an editorial page */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent 0 14px, ${colour}26 14px 15px)`,
          maskImage: "linear-gradient(90deg, black, transparent 70%)",
        }}
      />
      <span className={`${monoFont} relative m-3 text-[9px] uppercase tracking-wider text-[#F5F8FA]/40`}>
        Cover image
      </span>
    </div>
  );
}

export function GazetteCover({ issue, className = "" }: { issue: GazetteIssue; className?: string }) {
  if (issue.cover) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image src={issue.cover.src} alt={issue.cover.alt} fill sizes="160px" className="object-cover" />
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className={`relative flex flex-col justify-between overflow-hidden border border-[#C96C8E]/30 bg-[#F5F8FA]/[0.04] p-3 ${className}`}
    >
      <div>
        <p className={`${displayFont} text-lg leading-none text-[#F5F8FA]`}>The Gazette</p>
        <div className="mt-2 h-px w-full" style={{ background: ROSE }} />
      </div>
      <div className="space-y-1.5">
        {[90, 70, 80, 55].map((w) => (
          <div key={w} className="h-1 rounded bg-[#F5F8FA]/10" style={{ width: `${w}%` }} />
        ))}
      </div>
      <p className={`${monoFont} truncate text-[9px] uppercase tracking-wider text-[#C96C8E]`}>
        {issue.volume}
      </p>
    </div>
  );
}
