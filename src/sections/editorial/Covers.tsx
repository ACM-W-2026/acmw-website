import Image from "next/image";
import type { Article, GazetteIssue } from "./types";
import { CATEGORY_COLOURS, PINK, ROSE } from "./styles";
import { pad2, seeded, volumeNumber } from "./art";

// Covers show the real image when one exists. Until then each article gets
// its own generated "print" artwork and each Gazette issue a printed-paper
// cover. Both are decorative, so they are hidden from screen readers.

/** Adds "relative" unless the caller already positions the cover (e.g. "absolute inset-0"). */
const positioned = (className: string) => (/\b(absolute|fixed)\b/.test(className) ? className : `relative ${className}`);

const W = 400;
const H = 300;

interface ArticleCoverProps {
  article: Article;
  className?: string;
  /** Classes for the <img> itself (e.g. parallax). */
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
}

export function ArticleCover({
  article,
  className = "",
  imgClassName = "",
  sizes = "(min-width: 768px) 50vw, 100vw",
  priority = false,
}: ArticleCoverProps) {
  if (article.cover) {
    return (
      <div className={`overflow-hidden ${positioned(className)}`}>
        <Image
          src={article.cover.src}
          alt={article.cover.alt}
          fill
          sizes={sizes}
          preload={priority}
          draggable={false}
          className={`object-cover ${imgClassName}`}
          style={article.cover.position ? { objectPosition: article.cover.position } : undefined}
        />
      </div>
    );
  }
  return <InkArt article={article} className={className} />;
}

/**
 * Generated cover in the language of a printed page: a halftone burst, a huge
 * cropped serif initial, a column of "type", and one loose thread (the site's
 * motif) running through it. Seeded from the slug, so every article differs.
 */
function InkArt({ article, className }: { article: Article; className: string }) {
  const colour = CATEGORY_COLOURS[article.category];
  const rand = seeded(article.slug);

  // Halftone: dots shrink with distance from a focal point. One <path> for all dots.
  const fx = 0.5 + rand() * 0.35;
  const fy = 0.2 + rand() * 0.55;
  const reach = 0.42 + rand() * 0.18;
  const step = 11;
  let dots = "";
  for (let row = 0, y = step / 2; y < H; row++, y += step) {
    for (let x = step / 2 + (row % 2) * (step / 2); x < W; x += step) {
      const dx = x / W - fx;
      const dy = (y / H - fy) * 0.75;
      const r = 4.4 * (1 - Math.sqrt(dx * dx + dy * dy) / reach);
      if (r > 0.45) {
        const rr = r.toFixed(2);
        dots += `M${(x - r).toFixed(2)} ${y}a${rr} ${rr} 0 1 0 ${(2 * r).toFixed(2)} 0a${rr} ${rr} 0 1 0 ${(-2 * r).toFixed(2)} 0`;
      }
    }
  }

  // Column of "type" on the left.
  const lines: Array<{ y: number; w: number }> = [];
  for (let y = 46; y < H - 44; y += 10) {
    if (rand() < 0.12) continue; // paragraph break
    lines.push({ y, w: 60 + rand() * 50 });
  }

  // One thread across the page.
  const y0 = H * (0.25 + rand() * 0.5);
  const y1 = H * (0.25 + rand() * 0.5);
  const thread = `M-10 ${y0.toFixed(1)} C${(W * 0.3).toFixed(1)} ${(H * rand()).toFixed(1)}, ${(W * 0.65).toFixed(1)} ${(H * rand()).toFixed(1)}, ${W + 10} ${y1.toFixed(1)}`;

  const letter = article.title.trim().charAt(0).toUpperCase();
  const glyphX = W * (0.6 + rand() * 0.15);

  return (
    <div aria-hidden="true" className={`overflow-hidden bg-[#0B1018] ${positioned(className)}`}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id={`glow-${article.slug}`} cx={fx} cy={fy} r="0.8">
            <stop offset="0" stopColor={colour} stopOpacity="0.28" />
            <stop offset="1" stopColor={colour} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#glow-${article.slug})`} />

        <g className="transition-transform duration-[1400ms] ease-out group-hover:-translate-x-3 group-hover:translate-y-2">
          <path d={dots} fill={colour} opacity="0.55" />
        </g>

        <g fill="#F5F8FA" opacity="0.13">
          <rect x="22" y="26" width="70" height="5" />
          {lines.map((line) => (
            <rect key={line.y} x="22" y={line.y} width={line.w} height="2.4" />
          ))}
        </g>
        <line x1="148" y1="22" x2="148" y2={H - 22} stroke="#F5F8FA" strokeOpacity="0.1" />

        <g className="transition-transform duration-[1400ms] ease-out group-hover:-translate-y-4">
          <text
            x={glyphX}
            y={H * 0.98}
            textAnchor="middle"
            fontSize="330"
            style={{ fontFamily: "var(--font-editorial-display), Georgia, serif" }}
            fill={colour}
            fillOpacity="0.1"
            stroke={colour}
            strokeWidth="1.4"
            strokeOpacity="0.85"
          >
            {letter}
          </text>
        </g>

        <path d={thread} fill="none" stroke="#F5F8FA" strokeOpacity="0.55" strokeWidth="1" />
        <path d={thread} fill="none" stroke={colour} strokeWidth="1.2" transform="translate(0 5)" />
      </svg>
    </div>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * A printed newsletter cover. Sizes come from the cover's own width (cqw
 * units), so the same design works as a small shelf thumbnail and as the
 * large featured issue. Give it an aspect ratio via className.
 */
export function GazetteCover({ issue, className = "" }: { issue: GazetteIssue; className?: string }) {
  if (issue.cover) {
    // The real front page. Newsletter pages are tall, so the top (masthead and
    // lead story) is what shows in the cover frame.
    return (
      <div className={`relative overflow-hidden bg-[#efe9e0] ${className}`}>
        <Image
          src={issue.cover.src}
          alt={issue.cover.alt}
          fill
          sizes="(min-width: 1024px) 340px, 45vw"
          draggable={false}
          className="object-cover object-top"
        />
        <div aria-hidden="true" className="ed-binding pointer-events-none absolute inset-0" />
      </div>
    );
  }

  return (
    <div aria-hidden="true" className={`ed-paper relative overflow-hidden ${className}`}>
      <div className="absolute inset-0 flex flex-col p-[6cqw]">
        <div className="flex justify-between font-[family-name:var(--font-editorial-mono)] text-[3.2cqw] uppercase tracking-[0.14em] text-[#0D131C]/70">
          <span>SSN ACM-W</span>
          <span>
            {MONTHS[issue.month - 1]} {issue.year}
          </span>
        </div>
        <p className="mt-[3cqw] font-[family-name:var(--font-editorial-display)] text-[17cqw] font-semibold leading-[0.9] tracking-tight">
          The Gazette
        </p>
        <div className="mt-[2.5cqw] h-[1.8cqw] border-t-[0.8cqw] border-b border-[#0D131C]" />
        <div className="mt-[2cqw] flex justify-between font-[family-name:var(--font-editorial-mono)] text-[3cqw] uppercase tracking-[0.14em] text-[#0D131C]/70">
          <span>{issue.volume}</span>
          <span>Monthly newsletter</span>
        </div>

        <div className="relative mt-auto flex items-end justify-end">
          <div
            className="ed-halftone absolute bottom-[4cqw] left-[4cqw] size-[54cqw] rounded-full"
            style={{ color: PINK, maskImage: "radial-gradient(circle, black 30%, transparent 70%)" }}
          />
          <span
            className="relative font-[family-name:var(--font-editorial-display)] text-[48cqw] font-semibold leading-[0.78]"
            style={{ color: ROSE }}
          >
            {pad2(volumeNumber(issue.volume))}
          </span>
        </div>

        <ul className="mt-[3cqw] space-y-[1cqw] border-t border-[#0D131C]/40 pt-[2.5cqw] text-[3.3cqw] leading-tight text-[#0D131C]/80">
          {issue.highlights.slice(0, 3).map((item) => (
            <li key={item} className="truncate">
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="ed-binding pointer-events-none absolute inset-0" />
    </div>
  );
}
