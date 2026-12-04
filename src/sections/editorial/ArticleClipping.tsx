import Image from "next/image";
import { ViewTransition, type CSSProperties } from "react";
import type { Article, ArticleBlock, CoverImage } from "./types";
import { formatDate, readingMinutes } from "./format";
import { coverTransitionName, pad2, tornEdgePx } from "./art";
import { displayFont, monoFont } from "./styles";

/*
 * A whole article printed as a newspaper clipping: blackletter masthead,
 * headline, halftone photos and the text set in columns (one, two or three,
 * depending on the clipping's width). Torn top and bottom edges, tape, paper
 * grain and fold lines make it look cut out of a real paper.
 */

// Fine paper grain (an SVG noise texture).
export const PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.27 0 0 0 0 0.15 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const INK = "text-[#1f1b16]";

export function ArticleClipping({ article, number }: { article: Article; number: number }) {
  const firstParagraph = article.body.findIndex((block) => typeof block === "string");

  return (
    <div className="relative @container [filter:drop-shadow(0_30px_40px_rgba(0,0,0,0.65))]">
      <div
        className={`relative bg-[radial-gradient(ellipse_at_30%_15%,#f4ecd9,#e7d9bc_55%,#d3bf98)] px-[clamp(20px,6.5cqw,60px)] pb-16 pt-12 ${INK}`}
        style={{ clipPath: tornEdgePx(article.slug) }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60 mix-blend-multiply" style={{ backgroundImage: PAPER_GRAIN }} />
        {/* Fold lines from being folded into thirds */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/3 h-[2px] bg-[linear-gradient(180deg,rgba(0,0,0,0.1),rgba(255,255,255,0.35))]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-2/3 h-[2px] bg-[linear-gradient(180deg,rgba(0,0,0,0.1),rgba(255,255,255,0.35))]" />

        {article.isSample && (
          // A rubber stamp, as an editor would mark a proof
          <p
            className={`${monoFont} absolute right-[6cqw] top-[5cqw] rotate-[14deg] rounded-md border-[3px] border-[#a3262a]/70 px-3 py-1 text-[clamp(11px,1.8cqw,16px)] font-bold uppercase tracking-[0.3em] text-[#a3262a]/70 mix-blend-multiply`}
          >
            Draft
          </p>
        )}

        {/* Masthead */}
        <p className="text-center font-[family-name:var(--font-editorial-blackletter)] text-[clamp(34px,7.6cqw,70px)] leading-none">The Chapter Chronicle</p>
        <div className={`${monoFont} mt-3 grid grid-cols-2 gap-y-1 border-y-[3px] border-double border-[#1f1b16]/75 py-1.5 text-[clamp(9px,1.3cqw,11px)] font-semibold uppercase tracking-[0.1em] @[620px]:grid-cols-4`}>
          <span>Vol. 01 · No. {pad2(number)}</span>
          <span className="text-right @[620px]:text-center">SSN ACM-W · Chennai</span>
          <time dateTime={article.publishDate} className="@[620px]:text-center">
            {formatDate(article.publishDate)}
          </time>
          <span className="text-right">Free to every reader</span>
        </div>

        {/* Headline */}
        <p className={`${monoFont} mt-[4cqw] text-[clamp(10px,1.4cqw,12px)] font-semibold uppercase tracking-[0.2em] text-[#8E3F5E]`}>{article.category}</p>
        <h1 className={`${displayFont} mt-1 text-[clamp(32px,6.6cqw,62px)] font-bold leading-[0.95]`}>{article.title}</h1>
        {article.standfirst && (
          <p className={`${displayFont} mt-3 text-[clamp(18px,2.8cqw,25px)] italic leading-snug text-[#1f1b16]/85`}>{article.standfirst}</p>
        )}
        <p className={`${monoFont} mt-4 flex flex-wrap gap-x-4 border-t border-[#1f1b16]/40 pt-2 text-[clamp(10px,1.3cqw,11px)] uppercase tracking-[0.12em] text-[#1f1b16]/75`}>
          <span>By {article.author}</span>
          <span>{readingMinutes(article.body)} min read</span>
        </p>

        {/* Lead photo (the story's card photo grows into this) */}
        {article.cover && (
          <figure className="mt-5">
            <ViewTransition name={coverTransitionName(article.slug)} share="ed-morph" default="none">
              <Halftone image={article.cover} className="aspect-[16/9]" sizes="(min-width: 1024px) 880px, 100vw" priority />
            </ViewTransition>
            <Caption text={article.cover.alt} credit={article.cover.credit} />
          </figure>
        )}

        {/* The story, set in columns */}
        <div className="mt-6 columns-1 gap-7 [column-rule:1px_solid_rgba(31,27,22,0.22)] @[560px]:columns-2 @[800px]:columns-3">
          {article.body.map((block, i) => (
            <Block key={i} block={block} lead={i === firstParagraph} />
          ))}
        </div>

        <p aria-hidden="true" className="mt-8 text-center text-lg tracking-[0.6em] text-[#1f1b16]/60">
          ◆◆◆
        </p>
        {article.tags.length > 0 && (
          <p className={`${monoFont} mt-3 text-center text-[11px] uppercase tracking-[0.16em] text-[#1f1b16]/65`}>
            Filed under {article.tags.map((tag) => `#${tag}`).join("  ")}
          </p>
        )}
      </div>

      {/* Tape */}
      <div aria-hidden="true" className="absolute -top-3 left-[8%] h-8 w-28 -rotate-[8deg] bg-[#f6f0de]/55 shadow-[0_1px_3px_rgba(0,0,0,0.25)] backdrop-blur-[1px]" />
      <div aria-hidden="true" className="absolute -top-3 right-[8%] h-8 w-28 rotate-[6deg] bg-[#f6f0de]/55 shadow-[0_1px_3px_rgba(0,0,0,0.25)] backdrop-blur-[1px]" />
    </div>
  );
}

function Block({ block, lead }: { block: ArticleBlock; lead: boolean }) {
  if (typeof block === "string") {
    return (
      <p
        className={`${displayFont} mb-3 text-left text-[17px] @[560px]:text-justify leading-[1.45] [hyphens:auto] ${
          lead
            ? "first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-[family-name:var(--font-editorial-blackletter)] first-letter:text-[64px] first-letter:leading-[0.8] first-letter:text-[#8E3F5E]"
            : "indent-[1.4em]"
        }`}
      >
        {block}
      </p>
    );
  }

  if (block.type === "quote") {
    return (
      <figure className="my-6 border-y-[3px] border-double border-[#1f1b16]/70 py-5 text-center [column-span:all]">
        <blockquote className={`${displayFont} mx-auto max-w-3xl text-[clamp(22px,3.6cqw,32px)] font-semibold italic leading-tight`}>
          “{block.text}”
        </blockquote>
        {block.attribution && (
          <figcaption className={`${monoFont} mt-3 text-[11px] uppercase tracking-[0.18em] text-[#8E3F5E]`}>{block.attribution}</figcaption>
        )}
      </figure>
    );
  }

  // Wide photos sit inside a column; full-width photos span every column.
  return block.size === "full" ? (
    <figure className="my-6 [column-span:all]">
      <Halftone image={block.image} className="aspect-[21/9]" sizes="(min-width: 1024px) 880px, 100vw" />
      <Caption text={block.caption} credit={block.image.credit} />
    </figure>
  ) : (
    <figure className="mb-4 break-inside-avoid">
      <Halftone image={block.image} className="aspect-[4/3]" sizes="(min-width: 1024px) 300px, 100vw" />
      <Caption text={block.caption} credit={block.image.credit} />
    </figure>
  );
}

/** A photo printed in newsprint: grey, slightly warm, with halftone dots. */
function Halftone({ image, className, sizes, priority = false }: { image: CoverImage; className: string; sizes: string; priority?: boolean }) {
  return (
    <div className={`relative overflow-hidden bg-[#cbb894] ${className}`}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={priority}
        draggable={false}
        className="object-cover [filter:grayscale(1)_sepia(0.3)_contrast(1.15)]"
        style={image.position ? { objectPosition: image.position } : undefined}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-35 mix-blend-multiply"
        style={{ backgroundImage: "radial-gradient(rgba(40,30,20,0.55) 30%, transparent 32%)", backgroundSize: "3px 3px" } as CSSProperties}
      />
    </div>
  );
}

function Caption({ text, credit }: { text?: string; credit?: string }) {
  if (!text && !credit) return null;
  return (
    <figcaption className="mt-1.5 flex flex-wrap justify-between gap-x-4 border-b border-[#1f1b16]/30 pb-1.5">
      {text && <span className={`${displayFont} text-[14px] italic leading-snug text-[#1f1b16]/80`}>{text}</span>}
      {credit && <span className={`${monoFont} text-[9px] uppercase tracking-[0.12em] text-[#1f1b16]/55`}>{credit}</span>}
    </figcaption>
  );
}
