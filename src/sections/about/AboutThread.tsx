import { heroCurves, heroStart, type Point } from "./aboutThreadGeometry";

// The authored stations follow the desktop grid in about.css. Each control
// point can spread the bundle independently, so it opens, crosses and gathers.
const curves: [Point, Point, Point][] = [
  ...heroCurves,
  [[742, 487, 0, -20], [605, 414, 0, 16], [438, 454, 0, 9]],
  [[291, 485, 0, -13], [112, 411, 0, 24], [62, 521, 9, 15]],
  [[28, 596, 12], [15, 700, 10, -8], [164, 724, 0, -9]],
  [[354, 755, 0, 18], [534, 688, 0, -16], [774, 729, 0, 9]],
  [[1046, 771, 0, -16], [1236, 712, 0, 22], [1342, 787, 8, 8]],
  [[1433, 861, -8], [1359, 951, -9], [1388, 1020, -7]],
  [[1435, 1155, -12], [1222, 1099, 0, -23], [1030, 1123, 0, 9]],
  [[789, 1159, 0, 9], [490, 1085, 0, 19], [249, 1122, 0, -7]],
  [[72, 1147, 3, -9], [22, 1180, 10], [44, 1321, 10]],
  [[72, 1448, 8], [20, 1492, 9], [153, 1545, 0, 10]],
  [[336, 1619, 0, -18], [489, 1497, 0, 19], [736, 1541, 0, 8]],
  [[978, 1585, 0, -20], [1249, 1478, 0, 24], [1358, 1614, -9, 8]],
  [[1435, 1707, -9], [1350, 1795, -9], [1392, 1888, -10]],
  [[1441, 2015, -10], [1194, 1945, 0, 15], [1011, 1984, 0, 11]],
  [[794, 2035, 0, -17], [636, 1960, 0, 21], [398, 1995, 0, -7]],
  [[210, 2026, 0, 13], [18, 1975, 11], [44, 2155, 10]],
  [[81, 2349, 11], [95, 2390, 0, -19], [327, 2354, 0, -8]],
  [[595, 2302, 0, 18], [710, 2389, 0, -18], [1012, 2350, 0, 9]],
  [[1235, 2322, 0, 13], [1399, 2358, -9, 19], [1386, 2482, -11]],
  [[1365, 2691, -10], [1100, 2622, 0, 23], [942, 2636, 0, 8]],
  [[730, 2659, 0, -24], [530, 2579, 0, 21], [327, 2632, 0, 8]],
  [[170, 2673, 0, -19], [94, 2622, 0, 22], [45, 2547, 0, 28]],
];

function threadPath(spread: number) {
  const at = ([x, y, dx = 0, dy = 0]: Point) =>
    `${(x + dx * spread).toFixed(1)} ${(y + dy * spread).toFixed(1)}`;
  return `M ${at(heroStart)} ${curves.map((curve) => `C ${curve.map(at).join(" ")}`).join(" ")}`;
}

const strands = Array.from({ length: 17 }, (_, index) => {
  const spread = (index - 8) / 8;
  return {
    path: threadPath(spread),
    palette: spread < -0.16 ? "blue" : spread > 0.22 ? "rose" : "silk",
    opacity: 0.15 + 0.26 * (1 - Math.abs(spread)),
    width: index % 9 === 0 ? 0.9 : 0.58,
  };
});

export function AboutThread() {
  return (
    <svg className="about-thread" viewBox="0 0 1440 2696" preserveAspectRatio="none" fill="none" aria-hidden="true">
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
      {strands.map(({ path, palette, opacity, width }) => (
        <path key={path} d={path} stroke={`url(#about-${palette})`} strokeWidth={width} opacity={opacity} vectorEffect="non-scaling-stroke" />
      ))}
      <path d={threadPath(0.05)} stroke="url(#about-light)" strokeWidth="1.2" opacity=".66" vectorEffect="non-scaling-stroke" />
      <path d={threadPath(-0.17)} stroke="url(#about-light)" strokeWidth=".85" opacity=".48" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
