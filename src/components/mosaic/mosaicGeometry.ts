type Point = readonly [number, number];
type Curve = readonly [Point, Point, Point, Point];
type Edge = readonly [keyof typeof edges, reverse?: true];

// Five surrounding cells meet the central cell at these junctions.
const north: Point = [573, 58];
const east: Point = [1220, 315];
const southeast: Point = [795, 593];
const south: Point = [458, 573];
const west: Point = [66, 356];
const upperLeft: Point = [461, 208];
const upperRight: Point = [800, 215];
const lowerRight: Point = [753, 436];
const lowerLeft: Point = [498, 451];
const midLeft: Point = [354, 339];

const edges = {
  northEast: [
    [north, [706, 22], [867, 28], [1013, 64]],
    [[1013, 64], [1146, 96], [1238, 163], [1227, 251]],
    [[1227, 251], [1226, 278], [1223, 295], east],
  ],
  eastSouth: [
    [east, [1247, 424], [1156, 517], [1020, 557]],
    [[1020, 557], [928, 584], [864, 575], southeast],
  ],
  lowerRim: [
    [southeast, [669, 630], [555, 635], south],
  ],
  southWest: [
    [south, [344, 564], [236, 565], [152, 512]],
    [[152, 512], [97, 480], [39, 415], west],
  ],
  westNorth: [
    [west, [36, 312], [28, 272], [38, 213]],
    [[38, 213], [55, 88], [190, 50], [320, 43]],
    [[320, 43], [425, 29], [510, 68], north],
  ],
  northSpoke: [
    [north, [523, 101], [544, 155], upperLeft],
  ],
  eastSpoke: [
    [east, [1052, 365], [945, 284], upperRight],
  ],
  southeastSpoke: [
    [southeast, [798, 537], [760, 501], lowerRight],
  ],
  southSpoke: [
    [south, [459, 527], [481, 490], lowerLeft],
  ],
  westSpoke: [
    [west, [156, 317], [263, 378], midLeft],
  ],
  centreTop: [
    [upperLeft, [553, 169], [706, 151], upperRight],
  ],
  centreRight: [
    [upperRight, [835, 282], [774, 374], lowerRight],
  ],
  centreBottom: [
    [lowerRight, [655, 481], [590, 470], lowerLeft],
  ],
  centreLowerLeft: [
    [lowerLeft, [424, 439], [392, 396], midLeft],
  ],
  centreUpperLeft: [
    [midLeft, [375, 294], [426, 256], upperLeft],
  ],
} satisfies Record<string, Curve[]>;

function trace(segments: Edge[], closed = false) {
  const curves = segments.flatMap(([id, reverse]) =>
    reverse
      ? edges[id].slice().reverse().map(([start, first, second, end]) => [end, second, first, start] as const)
      : edges[id],
  );
  const [start] = curves[0];
  return `M${start.join(" ")} ${curves.map(([, first, second, end]) =>
    `C${first.join(" ")} ${second.join(" ")} ${end.join(" ")}`,
  ).join(" ")}${closed ? " Z" : ""}`;
}

export const aboutExitSeam = trace([["eastSpoke", true]]);

export const bounds = { width: 1280, height: 650 };

export const cellPaths = {
  events: trace([["westNorth"], ["northSpoke"], ["centreUpperLeft", true], ["westSpoke", true]], true),
  projects: trace([["northEast"], ["eastSpoke"], ["centreTop", true], ["northSpoke", true]], true),
  editorial: trace([["eastSouth"], ["southeastSpoke"], ["centreRight", true], ["eastSpoke", true]], true),
  about: trace([["centreTop"], ["centreRight"], ["centreBottom"], ["centreLowerLeft"], ["centreUpperLeft"]], true),
  team: trace([["southWest"], ["westSpoke"], ["centreLowerLeft", true], ["southSpoke", true]], true),
  cspathshala: trace([["lowerRim"], ["southSpoke"], ["centreBottom", true], ["southeastSpoke", true]], true),
};

export const rim = trace([["westNorth"], ["northEast"], ["eastSouth"], ["lowerRim"], ["southWest"]], true);

const sharedEdges = [
  "northSpoke", "eastSpoke", "southeastSpoke", "southSpoke", "westSpoke",
  "centreTop", "centreRight", "centreBottom", "centreLowerLeft", "centreUpperLeft",
] satisfies (keyof typeof edges)[];

export const seamSegments = ([
  "westNorth", "northEast", "eastSouth", "lowerRim", "southWest", ...sharedEdges,
] as const).map((id) => {
  const curves = edges[id];
  return { id, path: trace([[id]]), from: curves[0][0], to: curves[curves.length - 1][3] };
});

export const knots = [upperLeft, upperRight, lowerRight, lowerLeft, midLeft];

// Both outer strands begin at the southern junction. The inner routes grow
// from completed rim junctions and meet around About's shared cell.
export const weavingRim = [
  { path: trace([["southWest"], ["westNorth"], ["northEast"]]), start: .27, end: .51 },
  { path: trace([["lowerRim", true], ["eastSouth", true]]), start: .27, end: .51 },
];
export const weaveOrigin = south;

const schedules: Record<(typeof sharedEdges)[number], readonly [number, number, true?]> = {
  northSpoke: [.43, .52],
  eastSpoke: [.51, .66],
  southeastSpoke: [.40, .64],
  southSpoke: [.48, .66],
  westSpoke: [.38, .51],
  centreTop: [.52, .56],
  centreRight: [.56, .61],
  centreBottom: [.61, .66],
  centreLowerLeft: [.57, .66, true],
  centreUpperLeft: [.51, .57],
};

export const weavingSeams = sharedEdges.map((id) => {
  const [start, end, reverse] = schedules[id];
  return { path: trace([[id, reverse]]), start, end };
});
