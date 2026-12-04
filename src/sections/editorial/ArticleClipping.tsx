import Image from "next/image";
import type { CSSProperties } from "react";
import type { Article, ArticleBlock, CoverImage } from "./types";
import { formatDate, readingMinutes } from "./format";
import { pad2, tornEdgePx } from "./art";
import { displayFont, monoFont } from "./styles";

/*
 * A whole article printed as a clipping from "The Gazette", the chapter's own
 * paper: blackletter masthead, aged newsprint, halftone photos and the text
 * in columns. It is printed in the site's colours: navy ink, with pink and
 * blue as spot colours, and the paper is faintly stained with both.
 *
 * At 1000px and wider (the reader lays it out at 1200px or more and scales it
 * to fit the screen) it is a landscape page: story on the left in three
 * columns, photo on the right. Narrower, it stacks.
 */

// Fine paper grain (an SVG noise texture).
const PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.3 0 0 0 0 0.24 0 0 0 0 0.16 0 0 0 0.6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

// Aged newsprint tinted to the site: blush and lilac paper, washed with the
// site's pink from one corner and its blue from the other.
const PAPER = [
  "radial-gradient(ellipse at 0% 0%, rgba(237,36,122,0.3), transparent 55%)",
  "radial-gradient(ellipse at 100% 100%, rgba(21,149,208,0.32), transparent 55%)",
  "radial-gradient(ellipse at 100% 0%, rgba(120,90,200,0.14), transparent 45%)",
  "radial-gradient(ellipse at 45% 35%, #f4e9ec 0%, #e7dae2 55%, #cdbfd3 100%)",
].join(", ");

/** The site's colours, deepened so they read as printed ink. */
const INKS = { "--ink": "#16213A", "--rose": "#B8336A", "--blue": "#1B6FA8" } as CSSProperties;

export function ArticleClipping({ article, number }: { article: Article; number: number }) {
  const firstParagraph = article.body.findIndex((block) => typeof block === "string");

  return (
    <div className="relative @container [filter:drop-shadow(0_30px_45px_rgba(0,0,0,0.7))]" style={INKS}>
      <div
        className="relative px-[clamp(20px,4cqw,48px)] pb-[clamp(28px,4cqw,44px)] pt-[clamp(26px,3.6cqw,40px)] text-[var(--ink)]"
        style={{ clipPath: tornEdgePx(article.slug), backgroundImage: PAPER }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-70 mix-blend-multiply" style={{ backgroundImage: PAPER_GRAIN }} />
        {/* Age: darker edges, in a plum that sits with the navy site */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_70px_rgba(70,36,84,0.42),inset_0_0_14px_rgba(70,36,84,0.32)]" />
        {/* Fold lines */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] bg-[linear-gradient(90deg,rgba(0,0,0,0.08),rgba(255,255,255,0.3))]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 h-[2px] bg-[linear-gradient(180deg,rgba(0,0,0,0.08),rgba(255,255,255,0.3))]" />

        {/* Masthead */}
        <div className="relative grid items-end gap-4 @[1000px]:grid-cols-[1fr_auto_1fr]">
          <p className={`${monoFont} hidden text-[11px] uppercase leading-snug tracking-[0.14em] @[1000px]:block`}>
            <span className="text-[var(--rose)]">SSN ACM-W</span>
            <br />
            <span className="opacity-60">Student Chapter · Chennai</span>
          </p>
          <p className="text-center font-[family-name:var(--font-editorial-blackletter)] text-[clamp(40px,7cqw,84px)] leading-[0.9]">The Gazette</p>
          <p className={`${monoFont} hidden text-right text-[11px] uppercase leading-snug tracking-[0.14em] @[1000px]:block`}>
            <span className="text-[var(--blue)]">Women in Computing</span>
            <br />
            <span className="opacity-60">Features &amp; Notes</span>
          </p>
        </div>
        <div className="relative mt-3 border-t-[3px] border-[var(--ink)]" />
        <div className="relative mt-[2px] grid grid-cols-2 gap-[2px]">
          <span className="h-[2px] bg-[var(--rose)]" />
          <span className="h-[2px] bg-[var(--blue)]" />
        </div>
        <div className={`${monoFont} relative flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-[var(--ink)]/70 py-1.5 text-[clamp(9px,1cqw,11px)] font-semibold uppercase tracking-[0.12em]`}>
          <span>Vol. 01 · No. {pad2(number)}</span>
          <span className="text-[var(--blue)]">{article.category}</span>
          <time dateTime={article.publishDate}>{formatDate(article.publishDate)}</time>
        </div>

        <div className="relative mt-5 grid gap-x-8 gap-y-6 @[1000px]:grid-cols-[minmax(0,1fr)_340px]">
          {/* The story */}
          <div>
            <h1 className={`${displayFont} text-[clamp(32px,4.6cqw,56px)] font-bold leading-[0.95]`}>{article.title}</h1>
            {article.standfirst && <p className={`${displayFont} mt-2 text-[clamp(18px,1.9cqw,23px)] italic leading-snug opacity-85`}>{article.standfirst}</p>}
            <p
              className={`${monoFont} mt-3 flex flex-wrap items-center gap-x-4 border-y border-[var(--ink)]/40 py-1 text-[clamp(9px,0.95cqw,11px)] uppercase tracking-[0.12em] text-[var(--ink)]/75`}
            >
              <span>By {article.author}</span>
              <span>{readingMinutes(article.body)} min read</span>
              {article.isSample && (
                // A rubber stamp, as an editor would mark a proof
                <span className="-my-1 ml-auto rotate-[-4deg] rounded border-2 border-[var(--rose)]/80 px-2 font-bold tracking-[0.3em] text-[var(--rose)]">Draft</span>
              )}
            </p>
            <div className="mt-4 columns-1 gap-6 [column-rule:1px_solid_rgba(22,33,58,0.25)] @[560px]:columns-2 @[1000px]:columns-3">
              {article.body.map((block, i) => (
                <Block key={i} block={block} lead={i === firstParagraph} />
              ))}
            </div>
          </div>

          {/* Photo */}
          {article.cover && (
            <figure>
              <Halftone image={article.cover} className="aspect-[4/3] @[1000px]:aspect-[4/5]" sizes="(min-width: 1024px) 900px, 100vw" priority />
              <Caption text={article.cover.alt} credit={article.cover.credit} />
            </figure>
          )}
        </div>

        <div className={`${monoFont} relative mt-6 flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-[var(--ink)]/60 pt-2 text-[10px] uppercase tracking-[0.14em] text-[var(--ink)]/65`}>
          <span>Filed under {article.tags.map((tag) => `#${tag}`).join("  ")}</span>
          <span>
            The Gazette · SSN ACM-W <span className="text-[var(--rose)]">◆</span>
            <span className="text-[var(--blue)]">◆</span>
          </span>
        </div>
      </div>

      {/* Washi tape in the site's pink and blue */}
      <div aria-hidden="true" className="absolute -top-3 left-[6%] h-8 w-28 -rotate-[8deg] bg-[#F3A0C4]/60 shadow-[0_1px_3px_rgba(0,0,0,0.25)] backdrop-blur-[1px]" />
      <div aria-hidden="true" className="absolute -top-3 right-[6%] h-8 w-28 rotate-[6deg] bg-[#8FCBEA]/60 shadow-[0_1px_3px_rgba(0,0,0,0.25)] backdrop-blur-[1px]" />
    </div>
  );
}

function Block({ block, lead }: { block: ArticleBlock; lead: boolean }) {
  if (typeof block === "string") {
    return (
      <p
        className={`${displayFont} mb-2.5 text-left text-[16px] leading-[1.42] [hyphens:auto] @[560px]:text-justify @[1000px]:text-[15.5px] ${
          lead
            ? "first-letter:float-left first-letter:mr-1.5 first-letter:mt-1 first-letter:font-[family-name:var(--font-editorial-blackletter)] first-letter:text-[58px] first-letter:leading-[0.8] first-letter:text-[var(--rose)]"
            : "indent-[1.3em]"
        }`}
      >
        {block}
      </p>
    );
  }
  if (block.type === "quote") {
    return (
      <figure className="my-3 break-inside-avoid border-y-[3px] border-double border-[var(--ink)]/70 py-3 text-center">
        <span aria-hidden="true" className={`${displayFont} block text-5xl leading-[0.45] text-[var(--rose)]`}>
          “
        </span>
        <blockquote className={`${displayFont} mt-1 text-[20px] font-semibold italic leading-tight`}>{block.text}</blockquote>
        {block.attribution && (
          <figcaption className={`${monoFont} mt-2 text-[10px] uppercase tracking-[0.16em] text-[var(--blue)]`}>{block.attribution}</figcaption>
        )}
      </figure>
    );
  }
  return (
    <figure className="mb-3 break-inside-avoid">
      <Halftone image={block.image} className="aspect-[4/3]" sizes="(min-width: 1024px) 700px, 100vw" />
      <Caption text={block.caption} credit={block.image.credit} />
    </figure>
  );
}

/** A photo printed in newsprint: a navy, pink and blue duotone with halftone dots. */
function Halftone({ image, className, sizes, priority = false }: { image: CoverImage; className: string; sizes: string; priority?: boolean }) {
  return (
    <div className={`relative overflow-hidden bg-[#c9bfae] ${className}`}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={priority}
        draggable={false}
        className="object-cover [filter:grayscale(1)_contrast(1.12)]"
        style={image.position ? { objectPosition: image.position } : undefined}
      />
      {/* Highlights tinted pink to blue, shadows lifted to navy */}
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(135deg,#f6c3d9,#e6dbe6_50%,#b9dcf0)] mix-blend-multiply" />
      <div aria-hidden="true" className="absolute inset-0 bg-[#1d2a48] mix-blend-lighten" />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-30 mix-blend-multiply"
        style={{ backgroundImage: "radial-gradient(rgba(22,33,58,0.6) 30%, transparent 32%)", backgroundSize: "3px 3px" }}
      />
    </div>
  );
}

function Caption({ text, credit }: { text?: string; credit?: string }) {
  if (!text && !credit) return null;
  return (
    <figcaption className="mt-1.5 flex flex-wrap justify-between gap-x-4 border-b border-[var(--ink)]/30 pb-1.5">
      {text && <span className={`${displayFont} text-[14px] italic leading-snug opacity-80`}>{text}</span>}
      {credit && <span className={`${monoFont} text-[9px] uppercase tracking-[0.12em] opacity-55`}>{credit}</span>}
    </figcaption>
  );
}
