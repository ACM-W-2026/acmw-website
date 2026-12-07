"use client";

import { useEffect, useRef, useState } from "react";

type Point = [x: number, y: number, spreadX?: number, spreadY?: number];
type Curve = [Point, Point, Point];
type Gap = { top: number; height: number };
type ThreadLayout = {
  width: number;
  height: number;
  gaps: [Gap, Gap];
  communityPhotoLeft: number;
  signature: string;
};

const viewBoxWidth = 1440;

function threadPath(spread: number, layout: ThreadLayout) {
  const scaleX = viewBoxWidth / layout.width;
  const point = (x: number, y: number, spreadX = 0, spreadY = 0): Point => [
    x * scaleX,
    y,
    spreadX * scaleX,
    spreadY,
  ];
  const left = 48;
  const right = layout.width - 48;
  const w = layout.width;
  const [first, second] = layout.gaps;
  const curves: Curve[] = [
    // The entrance gathers from the open space beside the hero.
    [point(w * .92, 200, 0, 140), point(w * .86, 290, 8, -110), point(w * .76, 230, 0, -45)],
    [point(w * .69, 150, -6, 30), point(w * .65, 320, 9, 65), point(w * .58, 376, 0, 14)],
    [point(w * .52, 430, 0, -12), point(w * .42, 410, 0, 12), point(w * .3, 445, 0, 8)],
    [point(w * .18, 470, 0, -8), point(left, 420, 6, 16), point(left, 525, 6)],
    [point(left, 760, 6), point(w * .13, 755, 0, 10), point(w * .3, 750, 0, 8)],
    [point(w * .53, 717, 0, -12), point(w * .78, 750, 0, 12), point(right - 80, 750, 0, 8)],
    [point(right, 750, 5), point(right, 800, 5), point(right, 835, 5)],
    [point(right, 990, 5), point(right, 1080, 5), point(right - 100, 1110, 0, 8)],
    [point(w * .7, 1135, 0, -10), point(w * .3, 1100, 0, 10), point(left + 100, 1115, 0, 8)],
    [point(left, 1120, 5), point(left, 1170, 5), point(left, 1230, 5)],
    [point(left, first.top - 30, 5), point(left + 50, first.top + first.height * .45, 0, 8), point(left + 140, first.top + first.height * .45, 0, 8)],
    [point(w * .35, first.top + first.height * .25, 0, -12), point(w * .65, first.top + first.height * .65, 0, 12), point(right - 100, first.top + first.height * .5, 0, 8)],
    [point(right, first.top + first.height * .45, 5), point(right, first.top + first.height + 25, 5), point(right, first.top + first.height + 65, 5)],
    [point(right, second.top - 25, 5), point(right - 50, second.top + second.height * .45, 0, 8), point(right - 140, second.top + second.height * .45, 0, 8)],
    [point(w * .65, second.top + second.height * .25, 0, -10), point(w * .35, second.top + second.height * .65, 0, 10), point(left + 100, second.top + second.height * .5, 0, 8)],
    [point(left, second.top + second.height * .45, 5), point(left, second.top + second.height + 25, 5), point(left, second.top + second.height + 65, 5)],
    [point(left, layout.height - 360, 5), point(left, layout.height - 190, 5), point(left + 120, layout.height - 150, 0, 8)],
    [point(w * .35, layout.height - 110, 0, -12), point(w * .65, layout.height - 180, 0, 14), point(right - 80, layout.height - 130, 0, 10)],
    [point(right - 20, layout.height - 115, 0, 20), point(right - 10, layout.height - 105, 0, 30), point(right, layout.height - 85, 0, 40)],
  ];

  const at = ([x, y, dx = 0, dy = 0]: Point) =>
    `${(x + dx * spread).toFixed(1)} ${(y + dy * spread).toFixed(1)}`;
  return `M ${at(point(w - 40, 94, 9, 18))} ${curves.map((curve) => `C ${curve.map(at).join(" ")}`).join(" ")}`;
}

function sameLayout(left: ThreadLayout | null, right: ThreadLayout) {
  return left?.signature === right.signature;
}

export function AboutThread() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [layout, setLayout] = useState<ThreadLayout | null>(null);

  useEffect(() => {
    const page = svgRef.current?.parentElement;
    if (!page) return;

    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = page.getBoundingClientRect();
        const gapElements = Array.from(page.querySelectorAll<HTMLElement>(".about-thread-gap"));
        const communityPhoto = page.querySelector<HTMLElement>('[data-about-photo="community"]');
        if (gapElements.length !== 2 || !page.clientWidth) return;

        const gaps = gapElements.map((element) => {
          const rect = element.getBoundingClientRect();
          return { top: rect.top - bounds.top, height: rect.height };
        }) as [Gap, Gap];
        const width = page.clientWidth;
        const height = page.scrollHeight;
        const communityPhotoLeft = communityPhoto
          ? communityPhoto.getBoundingClientRect().left - bounds.left
          : 70;
        const signature = [width, height, ...gaps.flatMap(({ top, height: gapHeight }) => [top, gapHeight]), communityPhotoLeft]
          .map((value) => Math.round(value))
          .join(":");
        const next = { width, height, gaps, communityPhotoLeft, signature };
        setLayout((current) => sameLayout(current, next) ? current : next);
      });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(page);
    page.querySelectorAll<HTMLElement>("[data-about-section], .about-thread-gap, [data-about-photo='community']")
      .forEach((element) => observer.observe(element));
    window.addEventListener("resize", measure);
    measure();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const strands = layout ? Array.from({ length: 17 }, (_, index) => {
    const spread = (index - 8) / 8;
    return {
      index,
      path: threadPath(spread, layout),
      palette: spread < -0.16 ? "blue" : spread > 0.22 ? "rose" : "silk",
      opacity: 0.15 + 0.26 * (1 - Math.abs(spread)),
      width: index % 9 === 0 ? 0.9 : 0.58,
    };
  }) : [];

  return (
    <svg
      ref={svgRef}
      className="about-thread"
      viewBox={`0 0 ${viewBoxWidth} ${layout?.height ?? 1}`}
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      style={{ opacity: layout ? undefined : 0 }}
    >
      <defs>
        <linearGradient id="about-blue" gradientUnits="userSpaceOnUse" x1="60" x2="1400" y1="160" y2="262">
          <stop stopColor="#aa486e" /><stop offset=".35" stopColor="#84d2e7" />
          <stop offset=".64" stopColor="#75d9f6" /><stop offset=".83" stopColor="#4cb4dd" /><stop offset="1" stopColor="#ae82cf" />
        </linearGradient>
        <linearGradient id="about-rose" gradientUnits="userSpaceOnUse" x1="125" x2="1400">
          <stop stopColor="#e782ac" /><stop offset=".28" stopColor="#7d577f" />
          <stop offset=".61" stopColor="#ff7cae" /><stop offset=".8" stopColor="#d986ae" /><stop offset="1" stopColor="#ec6aa4" />
        </linearGradient>
        <linearGradient id="about-silk" gradientUnits="userSpaceOnUse" x1="10" x2="1440">
          <stop stopColor="#b05b8b" /><stop offset=".15" stopColor="#f6acbd" />
          <stop offset=".38" stopColor="#8ed3e3" /><stop offset=".58" stopColor="#e58cb7" />
          <stop offset=".74" stopColor="#ffdfc1" /><stop offset=".89" stopColor="#8edcf4" /><stop offset="1" stopColor="#e57cb1" />
        </linearGradient>
        <linearGradient id="about-light" gradientUnits="userSpaceOnUse" x1="0" x2="1440">
          <stop stopColor="#ff77af" /><stop offset=".22" stopColor="#ffc6cf" />
          <stop offset=".45" stopColor="#85d9ee" /><stop offset=".63" stopColor="#f683ae" />
          <stop offset=".79" stopColor="#fff2d9" /><stop offset="1" stopColor="#93dcf2" />
        </linearGradient>
      </defs>
      {strands.map(({ index, path, palette, opacity, width }) => (
        <path key={index} d={path} stroke={`url(#about-${palette})`} strokeWidth={width} opacity={opacity} vectorEffect="non-scaling-stroke" />
      ))}
      {layout && <path d={threadPath(0.05, layout)} stroke="url(#about-light)" strokeWidth="1.2" opacity=".66" vectorEffect="non-scaling-stroke" />}
      {layout && <path d={threadPath(-0.17, layout)} stroke="url(#about-light)" strokeWidth=".85" opacity=".48" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}
