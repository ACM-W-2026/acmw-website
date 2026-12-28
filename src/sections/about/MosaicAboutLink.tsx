"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { leaveMosaic } from "@/components/mosaic/mosaicNavigation";
import { aboutExitSeam } from "@/components/mosaic/mosaicGeometry";

const svgNamespace = "http://www.w3.org/2000/svg";

function startHandoff(mosaic: SVGSVGElement, navigate: () => void) {
  const matrix = mosaic.getScreenCTM();
  if (!matrix) return false;

  const overlay = document.createElement("div");
  overlay.setAttribute("aria-hidden", "true");
  Object.assign(overlay.style, { position: "fixed", inset: "0", zIndex: "50", pointerEvents: "none" });

  const veil = document.createElement("div");
  Object.assign(veil.style, {
    position: "absolute", inset: "0", background: "#11131c",
    clipPath: "inset(0 0 0 100%)",
  });
  const svg = document.createElementNS(svgNamespace, "svg");
  svg.setAttribute("viewBox", `0 0 ${innerWidth} ${innerHeight}`);
  Object.assign(svg.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
  overlay.append(veil, svg);

  function strand(path: string, color: string, width: number) {
    const line = document.createElementNS(svgNamespace, "path");
    line.setAttribute("d", path);
    line.setAttribute("fill", "none");
    line.setAttribute("stroke", color);
    line.setAttribute("stroke-width", String(width));
    line.setAttribute("stroke-linecap", "round");
    line.setAttribute("vector-effect", "non-scaling-stroke");
    line.setAttribute("pathLength", "1");
    line.style.strokeDasharray = "1 1";
    line.style.strokeDashoffset = "1";
    svg.append(line);
    return line;
  }

  const seam = document.createElementNS(svgNamespace, "path");
  seam.setAttribute("d", aboutExitSeam);
  const rim = seam.getPointAtLength(seam.getTotalLength()).matrixTransform(matrix);
  if (rim.x >= innerWidth || rim.x < 0 || rim.y >= innerHeight || rim.y < 0) return false;

  overlay.dataset.aboutHandoff = "";
  document.body.append(overlay);

  const draw = [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }];
  const frame = { easing: "ease-in-out", fill: "forwards" } as const;
  const exitY = Math.min(rim.y, innerHeight * .34);
  const gap = innerWidth - rim.x;
  const junctionX = rim.x + gap * .53;
  const junctionY = rim.y + (exitY - rim.y) * .58;
  const trunk = strand(
    `M ${rim.x} ${rim.y} C ${rim.x + gap * .19} ${rim.y - 5} ${junctionX - gap * .12} ${junctionY + 8} ${junctionX} ${junctionY}`,
    "#ffe5ef", 2.8,
  );
  const branchDelay = 165;
  const drawDuration = 360;
  trunk.animate(draw, { ...frame, duration: branchDelay });
  for (const [drift, color, width] of [[-24, "#9be4f5", 1.65], [0, "#ffe5ef", 2.4], [24, "#ff9bc4", 1.65]] as const) {
    const branch = strand(
      `M ${junctionX} ${junctionY} C ${junctionX + gap * .15} ${junctionY - 10} ${innerWidth - gap * .15} ${exitY + drift} ${innerWidth + 2} ${exitY + drift}`,
      color, width,
    );
    branch.animate(draw, { ...frame, delay: branchDelay, duration: drawDuration - branchDelay });
  }

  svg.animate([{ opacity: 1 }, { opacity: 0 }], { ...frame, delay: drawDuration, duration: 130 });
  const cover = veil.animate([{ clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0)" }], {
    ...frame, delay: drawDuration - 50, duration: 190,
  });

  function revealPage() {
    observer.disconnect();
    clearTimeout(expiry);
    overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" })
      .finished.then(() => overlay.remove(), () => overlay.remove());
  }
  const observer = new MutationObserver(() => {
    if (document.querySelector(".about-page")) revealPage();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  const expiry = window.setTimeout(revealPage, 2300);
  void cover.finished.then(navigate);
  return true;
}

export function MosaicAboutLink({ href, label, testId, children }: { href: string; label: string; testId: string; children: ReactNode }) {
  const link = useRef<HTMLAnchorElement>(null);
  const pending = useRef(false);
  const router = useRouter();

  return (
    <Link
      ref={link} href={href} prefetch={false} aria-label={label} data-testid={testId} className="living-mosaic-region"
      onNavigate={(event) => {
        if (pending.current) {
          event.preventDefault();
          return;
        }
        event.preventDefault();
        leaveMosaic(href, () => {
          const mosaic = link.current?.closest("svg");
          const animate = innerWidth > 980 && !matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (animate && mosaic && startHandoff(mosaic, () => {
            pending.current = false;
            if (link.current?.isConnected) router.push(href);
          })) {
            pending.current = true;
          } else {
            router.push(href);
          }
        }, () => router.push("/home"));
      }}
    >
      {children}
    </Link>
  );
}
