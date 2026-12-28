import { clampJourneyProgress } from "@/state/journeyScroll";
import { landscapeGeometry, portraitGeometry } from "./mosaicGeometry";

export const portraitMosaicQuery = "(max-width: 767px), (767px < width < 1024px) and (orientation: portrait)";
export const measuredFormationQuery = "(width < 1024px)";
export const terminalMotion = "(prefers-reduced-motion: no-preference)";
const easing = (p: number, start: number, end: number) => {
  const t = clampJourneyProgress(p, start, end);
  return t * t * (3 - 2 * t);
};
// Applied to the existing camera and the receiving SVG in the same frame.
export const terminalCameraLift = (progress: number, height: number, portrait: boolean) =>
  height * (portrait ? .29 : .19) * easing(progress, .005, portrait ? .19 : .155);
const opacity = (node: SVGElement, value: number) => node.setAttribute("opacity", value.toFixed(3));

export function bindMosaicFormation(stage: HTMLElement, portrait: boolean) {
  const { bounds, weaveOrigin } = portrait ? portraitGeometry : landscapeGeometry;
  const home = stage.querySelector<HTMLElement>(".formation-home")!;
  const svg = stage.querySelector<SVGSVGElement>(portrait ? ".living-mosaic-art--portrait" : ".living-mosaic-art--landscape")!;
  const silk = svg.querySelector<SVGGElement>(".formation-silk")!;
  const inlet = [...silk.querySelectorAll<SVGPathElement>("[data-inlet]")];
  const intersection = silk.querySelector<SVGCircleElement>("[data-inlet-knot]")!;
  const labels = [...svg.querySelectorAll<SVGGElement>("[data-region-label]")];
  const artDetails = [...svg.querySelectorAll<SVGElement>("[data-art-start]")].map((node) => ({
    node, start: Number(node.dataset.artStart), alpha: Number(node.getAttribute("opacity") ?? 1),
  }));
  const reveals = [...svg.querySelectorAll<SVGCircleElement>("[data-grow]")].map((node) => ({
    node, start: Number(node.dataset.grow),
  }));
  const masks = [...svg.querySelectorAll<SVGElement>("[data-reveal-mask]")];
  const strokes = [...silk.querySelectorAll<SVGPathElement>("[data-weave-start]")].map((node) => ({
    node, start: Number(node.dataset.weaveStart), end: Number(node.dataset.weaveEnd),
  }));
  const knots = [...silk.querySelectorAll<SVGCircleElement>("[data-thread-tip]")];
  const knotTimes = [.27, .52, .56, .61, .66, .51];
  let entryX = bounds.width / 2;
  let entryY = bounds.height;
  let svgUnitsPerPixel = 1;
  let lastProgress = -1;
  let isComplete = true;

  function measure(terminal?: SVGPathElement, cameraLift = 0) {
    // Relative geometry is stable whether the shared homepage is pinned or below the fold.
    const svgBox = svg.getBoundingClientRect();
    // A media-query change can hide this SVG before the controller rebinds.
    if (svgBox.width === 0) return;
    const homeBox = home.getBoundingClientRect();
    svgUnitsPerPixel = bounds.width / svgBox.width;
    entryY = (window.innerHeight - 1 - (svgBox.top - homeBox.top)) * svgUnitsPerPixel;
    // Read the terminal path only at takeover or on resize, after the camera
    // has been positioned. Each animation frame then uses the same lift as the world.
    const terminalMatrix = terminal?.getScreenCTM();
    const receiverMatrix = terminalMatrix && svg.getScreenCTM();
    if (terminal && terminalMatrix && receiverMatrix) {
      const tip = terminal.getPointAtLength(terminal.getTotalLength()).matrixTransform(terminalMatrix);
      tip.y += cameraLift;
      const entry = tip.matrixTransform(receiverMatrix.inverse());
      entryX = entry.x;
      entryY = entry.y;
    }
    lastProgress = -1;
  }

  function render(p: number) {
    if (p === lastProgress) return;
    lastProgress = p;
    const complete = p === 1;
    if (complete !== isComplete || !stage.hasAttribute("data-weaving")) {
      isComplete = complete;
      stage.toggleAttribute("data-weaving", !complete);
      home.inert = !complete;
      for (const node of masks) {
        if (complete) node.removeAttribute("mask");
        else node.setAttribute("mask", node.dataset.revealMask!);
      }
    }
    stage.style.setProperty("--formation-background", easing(p, .035, .365).toFixed(3));
    stage.style.setProperty("--formation-title", easing(p, .935, 1).toFixed(3));
    stage.style.setProperty("--formation-seams", easing(p, .79, .93).toFixed(3));
    stage.style.setProperty("--formation-tails", easing(p, .91, .995).toFixed(3));
    const narrative = easing(p, 0, .055) * (1 - easing(p, .17, .33));
    stage.style.setProperty("--formation-narrative", narrative.toFixed(3));

    if (complete) {
      finish();
      return;
    }

    for (const { node, start, end } of strokes) {
      const drawn = easing(p, start, end);
      node.style.visibility = drawn === 0 ? "hidden" : "visible";
      node.setAttribute("stroke-dashoffset", (1 - drawn).toFixed(4));
    }

    // The old helix ends at the bottom centre of its camera. Two curves
    // converge there before extending into the first actual rim junction.
    const draw = easing(p, .085, .27);
    const spread = easing(p, .105, .26);
    const originY = entryY - terminalCameraLift(p, window.innerHeight, portrait) * svgUnitsPerPixel;
    const [targetX, targetY] = weaveOrigin;
    const x = entryX + (targetX - entryX) * draw;
    // The loose threads initially sweep sideways, then meet the rim.
    const y = originY + (targetY - originY) * draw + (portrait ? 26 : 95) * Math.sin(draw * Math.PI);
    const exit = 1 - easing(p, .55, .79);
    inlet.forEach((node, index) => {
      const side = index === 0 ? -1 : 1;
      node.setAttribute("d", `M${entryX} ${originY}
        C${entryX + side * (portrait ? 24 : 76) * spread} ${originY + (portrait ? 37 : 94) * spread}
          ${x + side * (portrait ? 32 : 83) * spread} ${y - (portrait ? 23 : 63) * spread} ${x} ${y}`);
      opacity(node, easing(p, .09, .16) * exit);
    });
    intersection.setAttribute("cx", String(entryX));
    intersection.setAttribute("cy", String(originY - 2));
    opacity(intersection, easing(p, .012, .075) * (1 - easing(p, .16, .3)));
    knots.forEach((node, index) => {
      const time = knotTimes[index];
      opacity(node, easing(p, time, time + .035) * (1 - easing(p, .72, .88)));
    });

    for (const { node, start } of reveals) {
      node.setAttribute("r", (easing(p, start, start + .145) * (portrait ? 460 : 1350)).toFixed(1));
    }
    for (const { node, start, alpha } of artDetails) {
      node.style.opacity = (alpha * easing(p, start, start + .046)).toFixed(3);
    }
    const labelOrder = ["about", "events", "projects", "editorial", "team", "cspathshala"];
    labels.forEach((label) => {
      const start = .87 + labelOrder.indexOf(label.dataset.regionLabel!) * .009;
      const shown = easing(p, start, start + .057);
      opacity(label, shown);
      label.setAttribute("transform", `translate(0 ${(1 - shown) * 6})`);
    });
  }

  function finish() {
    home.inert = false;
    stage.removeAttribute("data-weaving");
    for (const node of masks) node.removeAttribute("mask");
    for (const { node } of artDetails) node.style.removeProperty("opacity");
    for (const label of labels) {
      label.removeAttribute("opacity");
      label.removeAttribute("transform");
    }
  }

  return { measure, render, finish };
}
