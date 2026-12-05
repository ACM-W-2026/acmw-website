import Link from "next/link";
import { bounds, cellPaths, knots, rim, seams } from "./mosaicGeometry";
import { mosaicRegions } from "./mosaicRegions";
import { RegionArtwork } from "./RegionArtwork";

export function LivingMosaic() {
  return (
    <div className="living-mosaic-stage" role="navigation" aria-label="The Living Mosaic destinations">
      <svg className="living-mosaic-art" viewBox={`0 0 ${bounds.width} ${bounds.height}`} data-testid="mosaic-svg">
        <defs>
          <pattern id="mosaic-weave" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 0h5M0 0v5" stroke="#f6e7d5" strokeWidth=".35" opacity=".24" />
          </pattern>
          <radialGradient id="mosaic-depth" cx=".5" cy=".42" r=".7">
            <stop stopColor="#090a0e" stopOpacity="0" /><stop offset="1" stopColor="#090a0e" stopOpacity=".55" />
          </radialGradient>
          <linearGradient id="mosaic-thread" gradientUnits="userSpaceOnUse" x1="62" y1="540" x2="1198" y2="111">
            <stop stopColor="#908782" /><stop offset=".24" stopColor="#bc899e" /><stop offset=".5" stopColor="#c9b6a1" />
            <stop offset=".77" stopColor="#7fadc2" /><stop offset="1" stopColor="#a27d8d" />
          </linearGradient>
          {mosaicRegions.map(({ id }) => (
            <clipPath id={`mosaic-clip-${id}`} key={id}><path d={cellPaths[id]} /></clipPath>
          ))}
          {mosaicRegions.map(({ id, tint }) => (
            <linearGradient id={`mosaic-tint-${id}`} key={id} x1=".26" y1="0" x2=".87" y2="1">
              <stop stopColor={tint[0]} /><stop offset="1" stopColor={tint[1]} />
            </linearGradient>
          ))}
        </defs>
        <path d={rim} className="living-mosaic-shadow" aria-hidden="true" />
        {mosaicRegions.map((region) => {
          const { id, x, y, size, lines, label, arrow, centered, href } = region;
          const path = cellPaths[id];
          const contents = (
            <>
              <g clipPath={`url(#mosaic-clip-${id})`} aria-hidden="true">
                <path d={path} fill={`url(#mosaic-tint-${id})`} />
                <path d={path} fill="url(#mosaic-weave)" />
                <RegionArtwork id={id} />
                <path d={path} fill="url(#mosaic-depth)" />
                <path d={path} className="living-mosaic-cell-light" />
                <text className="living-mosaic-region-title" fontSize={size} textAnchor={centered ? "middle" : "start"}>
                  {lines.map((line, index) => <tspan key={line} x={x} y={y + index * size * .91}>{line}</tspan>)}
                </text>
                {href ? (
                  <g transform={`translate(${arrow[0]} ${arrow[1]})`} className="living-mosaic-region-arrow">
                    <path d="M-6 6 6-6M-3-6h9v9" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                  </g>
                ) : (
                  <g transform={`translate(${x} ${y + 31})`}>
                    <rect x="-59" y="-15" width="118" height="27" rx="13.5" fill="#111c22" fillOpacity=".88" stroke="#9cb5ac" strokeOpacity=".47" />
                    <text className="living-mosaic-status" textAnchor="middle" y="2">Coming Soon</text>
                  </g>
                )}
              </g>
              <path d={path} fill="transparent" className="living-mosaic-hit-area" aria-hidden="true" />
              {href && <path d={path} className="living-mosaic-focus-ring" aria-hidden="true" />}
            </>
          );

          return href ? (
            <Link key={id} href={href} aria-label={label} data-testid={`mosaic-region-${id}`} className="living-mosaic-region">
              {contents}
            </Link>
          ) : (
            <g key={id} role="group" aria-label={`${label}, Coming Soon`} aria-disabled="true" data-testid={`mosaic-region-${id}`}>
              {contents}
            </g>
          );
        })}
        <g className="living-mosaic-seams" aria-hidden="true">
          <path d={rim} strokeWidth="2" opacity=".83" />
          <path d={rim} className="living-mosaic-fibre" />
          {seams.map((path) => (
            <g key={path}><path d={path} /><path d={path} className="living-mosaic-fibre" /></g>
          ))}
          {knots.map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.7" fill="#d3bba4" stroke="none" />)}
        </g>
        <g fill="none" strokeWidth="1" aria-hidden="true">
          <path d="M619 612c2 17 15 24 21 38" stroke="#c297a9" />
          <path d="M653 612c-2 18-9 25-13 38" stroke="#8baebe" />
        </g>
      </svg>
    </div>
  );
}
