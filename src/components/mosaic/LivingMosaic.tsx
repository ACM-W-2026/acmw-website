import { mosaicHues } from "@/data/mosaicPalette";
import { MosaicRegionLink } from "./MosaicRegionLink";
import { MosaicAboutLink } from "@/sections/about/MosaicAboutLink";
import { landscapeGeometry, portraitGeometry } from "./mosaicGeometry";
import { mosaicRegions, portraitPlacements } from "./mosaicRegions";
import { RegionArtwork } from "./RegionArtwork";

const reveal = {
  about: [540, 250, .66], events: [350, 339, .678], projects: [801, 215, .695],
  editorial: [753, 436, .722], team: [498, 451, .747], cspathshala: [753, 436, .775],
} as const;

const seamColors = {
  westNorth: [[0, "#ff62a3"], [.26, "#ff2a9a"], [.53, "#6adfff"], [.73, "#706aff"], [1, "#ffa1d1"]],
  northEast: [[0, "#90edff"], [.23, "#30d2ff"], [.55, "#00b5f5"], [1, "#1277bc"]],
  eastSouth: [[0, "#ff92d0"], [.35, "#ef3699"], [.74, "#ff2fa6"], [1, "#ff8ec9"]],
  lowerRim: [[0, "#ff83be"], [.32, "#a9fff6"], [.7, "#29cbb8"], [1, "#239bc4"]],
  southWest: [[0, "#ff8ec9"], [.35, "#ff36a7"], [.76, "#d256df"], [1, "#83edff"]],
  northSpoke: [[0, "#b7f7ff"], [.45, "#18bfff"], [.76, "#8d89ff"], [1, "#ffd1ee"]],
  eastSpoke: [[0, "#ffb5e0"], [.37, "#ff5bb5"], [.71, "#ad9bff"], [1, "#aef3ff"]],
  southeastSpoke: [[0, "#ffb4dc"], [.49, "#ff4d98"], [1, "#ffc1dd"]],
  southSpoke: [[0, "#50ded1"], [.55, "#8ccfff"], [1, "#ffbbeb"]],
  westSpoke: [[0, "#b0f5ff"], [.38, "#4ccaff"], [.72, "#bb86ff"], [1, "#ffd7ed"]],
  centreTop: [[0, "#f5bbeb"], [.44, "#a288ff"], [1, "#aaf0ff"]],
  centreRight: [[0, "#b0edff"], [.36, "#c47fff"], [.7, "#ff3e98"], [1, "#ffd1e6"]],
  centreBottom: [[0, "#ffd1e6"], [.35, "#ff70ae"], [.69, "#a7e4ff"], [1, "#a5f4ed"]],
  centreLowerLeft: [[0, "#a5f4ed"], [.58, "#42bded"], [1, "#ffc1e6"]],
  centreUpperLeft: [[0, "#ffc1e6"], [.42, "#ff3bb0"], [1, "#f5bbeb"]],
} as const;

export function LivingMosaic({ forming = false }: { forming?: boolean }) {
  return (
    <div className="living-mosaic-stage" role="navigation" aria-label="The Living Mosaic destinations">
      <MosaicArtwork forming={forming} />
      <MosaicArtwork forming={forming} portrait />
    </div>
  );
}

function MosaicArtwork({ forming, portrait = false }: { forming: boolean; portrait?: boolean }) {
  const { bounds, cellPaths, knots, rim, seamSegments, weavingRim, weavingSeams, weaveOrigin } =
    portrait ? portraitGeometry : landscapeGeometry;
  const variantPrefix = portrait ? "portrait-" : "";
  const prefix = forming ? `embedded-${variantPrefix}` : variantPrefix;
  const paint = (name: string) => `url(#${prefix}${name})`;
  const seams = seamSegments.map(({ id, path }) => (
    <path key={id} d={path} stroke={paint(`mosaic-seam-${id}`)} />
  ));

  return (
    <svg className={`living-mosaic-art living-mosaic-art--${portrait ? "portrait" : "landscape"}`}
      viewBox={`0 0 ${bounds.width} ${bounds.height}`} data-testid={`${variantPrefix}mosaic-svg`}>
      <defs>
        {forming && <>
          <radialGradient id={`${prefix}formation-reveal`}>
            <stop offset=".55" stopColor="#fff" /><stop offset="1" stopColor="#000" />
          </radialGradient>
          <linearGradient id={`${prefix}formation-silk`} x1="0" x2="1" y1="1" y2="0">
            <stop stopColor="#e5aa77" /><stop offset=".48" stopColor="#f2c7b4" /><stop offset="1" stopColor="#97c5de" />
          </linearGradient>
          <radialGradient id={`${prefix}formation-knot`}>
            <stop stopColor="#fff3e1" /><stop offset=".26" stopColor="#f8c898" stopOpacity=".7" />
            <stop offset="1" stopColor="#d78c6c" stopOpacity="0" />
          </radialGradient>
          {mosaicRegions.flatMap(({ id }) => {
            const [desktopX, desktopY, start] = reveal[id];
            const [cx, cy] = portrait ? portraitPlacements[id].reveal : [desktopX, desktopY];
            return ["surface", "art"].map((layer, index) => (
              <mask key={`${id}-${layer}`} id={`${prefix}formation-${id}-${layer}`} maskUnits="userSpaceOnUse"
                x="0" y="0" width={bounds.width} height={bounds.height}>
                <circle data-grow={start + index * .026} cx={cx} cy={cy} r="0" fill={paint("formation-reveal")} />
              </mask>
            ));
          })}
        </>}
        <pattern id={`${prefix}mosaic-weave`} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 0h5M0 0v5" stroke="#d6d8fc" strokeWidth=".3" opacity=".13" />
        </pattern>
        <radialGradient id={`${prefix}mosaic-depth`} cx=".5" cy=".42" r=".7">
          <stop stopColor="#050615" stopOpacity="0" /><stop offset="1" stopColor="#050615" stopOpacity=".28" />
        </radialGradient>
        {seamSegments.map(({ id, from, to }) => {
          return (
            <linearGradient key={id} id={`${prefix}mosaic-seam-${id}`} gradientUnits="userSpaceOnUse"
              x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]}>
              {seamColors[id].map(([offset, color]) => (
                <stop key={offset} offset={offset} stopColor={color} />
              ))}
            </linearGradient>
          );
        })}
        <radialGradient id={`${prefix}mosaic-junction-light`}>
          <stop stopColor="#fff8ff" />
          <stop offset=".13" stopColor="#fff0fa" stopOpacity=".75" />
          <stop offset=".44" stopColor="#ff74c5" stopOpacity=".32" />
          <stop offset="1" stopColor="#ff2c90" stopOpacity="0" />
        </radialGradient>
        {mosaicRegions.map(({ id }) => (
          <clipPath id={`${prefix}mosaic-clip-${id}`} key={id}><path d={cellPaths[id]} /></clipPath>
        ))}
        {mosaicRegions.map(({ id, tint }) => (
          <linearGradient id={`${prefix}mosaic-tint-${id}`} key={id} x1=".26" y1="0" x2=".87" y2="1">
            <stop stopColor={tint[0]} /><stop offset="1" stopColor={tint[1]} />
          </linearGradient>
        ))}
        {mosaicRegions.map(({ id }) => (
          <radialGradient id={`${prefix}mosaic-light-${id}`} key={id} cx=".32" cy=".12" r=".95">
            <stop stopColor={mosaicHues[id]} stopOpacity=".48" />
            <stop offset=".52" stopColor={mosaicHues[id]} stopOpacity=".13" />
            <stop offset="1" stopColor={mosaicHues[id]} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <path d={rim} className="living-mosaic-shadow" aria-hidden="true" />
      {mosaicRegions.map((region) => {
        const { id, lines, label, centered, href } = region;
        const { x, y, size, arrow } = portrait ? portraitPlacements[id] : region;
        const path = cellPaths[id];
        const contents = (
          <>
            {href && <path d={path} className="living-mosaic-region-recess" aria-hidden="true" />}
            <g className="living-mosaic-region-face" clipPath={paint(`mosaic-clip-${id}`)} aria-hidden="true">
              <g className="formation-surface" data-reveal-mask={forming ? paint(`formation-${id}-surface`) : undefined}>
                <path d={path} fill={paint(`mosaic-tint-${id}`)} />
                <path d={path} fill={paint(`mosaic-light-${id}`)} />
                <path d={path} fill={paint("mosaic-weave")} />
              </g>
              <g className="formation-artwork" data-reveal-mask={forming ? paint(`formation-${id}-art`) : undefined}>
                <g transform={portrait ? portraitPlacements[id].artwork : undefined}>
                  <RegionArtwork id={id} prefix={prefix} />
                </g>
              </g>
              <path d={path} fill={paint("mosaic-depth")} className="formation-depth" data-reveal-mask={forming ? paint(`formation-${id}-surface`) : undefined} />
              <path d={path} className="living-mosaic-cell-light" />
              {href && <path d={path} className="living-mosaic-hover-thread" stroke={mosaicHues[id]} />}
              <g data-region-label={forming ? id : undefined}>
                <text className="living-mosaic-region-title" fontSize={size} textAnchor={centered ? "middle" : "start"}>
                  {lines.map((line, index) => <tspan key={line} x={x} y={y + index * size * .91}>{line}</tspan>)}
                </text>
                {href ? (
                  <g transform={`translate(${arrow[0]} ${arrow[1]})`} className="living-mosaic-region-arrow">
                    <path d="M-6 6 6-6M-3-6h9v9" fill="none" stroke={mosaicHues[id]} strokeWidth="1.4" strokeLinecap="round" />
                  </g>
                ) : (
                  <g transform={`translate(${x} ${y + (portrait ? 21 : 31)})`}>
                    <path className="living-mosaic-status-thread" d={portrait ? "M-78-2h16m124 0h16" : "M-98-2h24m148 0h24"} />
                    <text className="living-mosaic-status" textAnchor="middle" y="2">In development</text>
                  </g>
                )}
              </g>
            </g>
            <path d={path} fill="transparent" className="living-mosaic-hit-area" aria-hidden="true" />
            {href && <path d={path} className="living-mosaic-focus-ring" aria-hidden="true" />}
          </>
        );

        if (id === "about" && href) {
          return <MosaicAboutLink key={id} href={href} label={label} testId={`${variantPrefix}mosaic-region-about`}>{contents}</MosaicAboutLink>;
        }

        return href ? (
          <MosaicRegionLink key={id} href={href} label={label} testId={`${variantPrefix}mosaic-region-${id}`}>
            {contents}
          </MosaicRegionLink>
        ) : (
          <g key={id} role="group" aria-label={`${label}, in development`} aria-disabled="true"
            className="living-mosaic-region-unavailable" data-testid={`${variantPrefix}mosaic-region-${id}`}>
            {contents}
          </g>
        );
      })}
      <g className="living-mosaic-seams" aria-hidden="true">
        <g className="living-mosaic-thread-glow">{seams}</g>
        {mosaicRegions.map(({ id }) => (
          <path key={id} d={cellPaths[id]} clipPath={paint(`mosaic-clip-${id}`)}
            className="living-mosaic-cell-edge" stroke={mosaicHues[id]} />
        ))}
        <g className="living-mosaic-thread-core">{seams}</g>
        {knots.map(([x, y]) => (
          <ellipse key={x} cx={x} cy={y} rx="16" ry="12" fill={paint("mosaic-junction-light")} stroke="none" />
        ))}
      </g>
      <g className="formation-tails" fill="none" strokeWidth="1" aria-hidden="true">
        <path d={portrait ? "M190 423c0 11 7 20 10 27" : "M619 612c2 17 15 24 21 38"} stroke="#c297a9" />
        <path d={portrait ? "M210 423c0 11-7 20-10 27" : "M653 612c-2 18-9 25-13 38"} stroke="#8baebe" />
      </g>
      {forming && <g className="formation-silk" stroke={paint("formation-silk")} aria-hidden="true">
        <path data-inlet="warp" fill="none" stroke="#edbf93" strokeWidth="1.65" />
        <path data-inlet="weft" fill="none" stroke="#dfa6b1" strokeWidth="1.3" />
        <circle data-inlet-knot fill={paint("formation-knot")} r="15" />
        {[...weavingRim, ...weavingSeams].map(({ path, start, end }) => (
          <path key={path} d={path} pathLength="1" strokeDasharray="1" strokeDashoffset="1"
            data-weave-start={start} data-weave-end={end} />
        ))}
        <circle data-thread-tip="origin" cx={weaveOrigin[0]} cy={weaveOrigin[1]} r="11" fill={paint("formation-knot")} />
        {knots.map(([x, y], index) => (
          <circle key={x} data-thread-tip={index} cx={x} cy={y} r="11" fill={paint("formation-knot")} />
        ))}
      </g>}
    </svg>
  );
}
