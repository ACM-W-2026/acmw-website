type Point = readonly [number, number];
type Curve = readonly [Point, Point, Point, Point];
type Edge = readonly [keyof typeof landscapeEdges, reverse?: true];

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

const landscapeEdges = {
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

type EdgeNetwork = Record<keyof typeof landscapeEdges, Curve[]>;

function trace(edges: EdgeNetwork, segments: Edge[], closed = false) {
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

const sharedEdges = [
  "northSpoke", "eastSpoke", "southeastSpoke", "southSpoke", "westSpoke",
  "centreTop", "centreRight", "centreBottom", "centreLowerLeft", "centreUpperLeft",
] satisfies (keyof typeof landscapeEdges)[];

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

function buildGeometry(bounds: { width: number; height: number }, edges: EdgeNetwork) {
  const cellPaths = {
    events: trace(edges, [["westNorth"], ["northSpoke"], ["centreUpperLeft", true], ["westSpoke", true]], true),
    projects: trace(edges, [["northEast"], ["eastSpoke"], ["centreTop", true], ["northSpoke", true]], true),
    editorial: trace(edges, [["eastSouth"], ["southeastSpoke"], ["centreRight", true], ["eastSpoke", true]], true),
    about: trace(edges, [["centreTop"], ["centreRight"], ["centreBottom"], ["centreLowerLeft"], ["centreUpperLeft"]], true),
    team: trace(edges, [["southWest"], ["westSpoke"], ["centreLowerLeft", true], ["southSpoke", true]], true),
    cspathshala: trace(edges, [["lowerRim"], ["southSpoke"], ["centreBottom", true], ["southeastSpoke", true]], true),
  };

  const rim = trace(edges, [["westNorth"], ["northEast"], ["eastSouth"], ["lowerRim"], ["southWest"]], true);

  const seamSegments = ([
    "westNorth", "northEast", "eastSouth", "lowerRim", "southWest", ...sharedEdges,
  ] as const).map((id) => {
    const curves = edges[id];
    return { id, path: trace(edges, [[id]]), from: curves[0][0], to: curves[curves.length - 1][3] };
  });

  const knots = [edges.centreTop[0][0], edges.centreRight[0][0], edges.centreBottom[0][0],
      edges.centreLowerLeft[0][0], edges.centreUpperLeft[0][0]];

  // Both outer strands begin at the southern junction. The inner routes grow
  // from completed rim junctions and meet around About's shared cell.
  const weavingRim = [
    { path: trace(edges, [["southWest"], ["westNorth"], ["northEast"]]), start: .27, end: .51 },
    { path: trace(edges, [["lowerRim", true], ["eastSouth", true]]), start: .27, end: .51 },
  ];
  const weaveOrigin = edges.lowerRim.at(-1)![3];

  const weavingSeams = sharedEdges.map((id) => {
    const [start, end, reverse] = schedules[id];
    return { path: trace(edges, [[id, reverse]]), start, end };
  });
  return { bounds, cellPaths, rim, seamSegments, knots, weavingRim, weaveOrigin, weavingSeams };
}

export const landscapeGeometry = buildGeometry({ width: 1280, height: 650 }, landscapeEdges);
export const { bounds, cellPaths, weaveOrigin } = landscapeGeometry;
export const aboutExitSeam = trace(landscapeEdges, [["eastSpoke", true]]);

const portraitNorth: Point = [188, 35];
const portraitEast: Point = [379, 183];
const portraitSoutheast: Point = [288, 397];
const portraitSouth: Point = [119, 396];
const portraitWest: Point = [18, 226];
const portraitUpperLeft: Point = [144, 158];
const portraitUpperRight: Point = [265, 151];
const portraitLowerRight: Point = [274, 272];
const portraitLowerLeft: Point = [145, 290];
const portraitMidLeft: Point = [106, 218];

export const portraitGeometry = buildGeometry({ width: 400, height: 450 }, {
  northEast: [
    [portraitNorth, [247, 11], [332, 27], [354, 76]],
    [[354, 76], [375, 110], [386, 142], portraitEast],
  ],
  eastSouth: [
    [portraitEast, [364, 223], [399, 274], [374, 321]],
    [[374, 321], [361, 357], [332, 383], portraitSoutheast],
  ],
  lowerRim: [[portraitSoutheast, [248, 436], [158, 437], portraitSouth]],
  southWest: [
    [portraitSouth, [55, 382], [26, 355], [20, 311]],
    [[20, 311], [14, 279], [27, 258], portraitWest],
  ],
  westNorth: [
    [portraitWest, [4, 175], [11, 111], [35, 72]],
    [[35, 72], [65, 21], [139, 17], portraitNorth],
  ],
  northSpoke: [[portraitNorth, [172, 72], [206, 130], portraitUpperLeft]],
  eastSpoke: [[portraitEast, [339, 203], [312, 187], portraitUpperRight]],
  southeastSpoke: [[portraitSoutheast, [305, 349], [266, 327], portraitLowerRight]],
  southSpoke: [[portraitSouth, [110, 357], [136, 330], portraitLowerLeft]],
  westSpoke: [[portraitWest, [43, 196], [70, 220], portraitMidLeft]],
  centreTop: [[portraitUpperLeft, [178, 144], [230, 133], portraitUpperRight]],
  centreRight: [[portraitUpperRight, [314, 180], [318, 244], portraitLowerRight]],
  centreBottom: [[portraitLowerRight, [236, 306], [185, 312], portraitLowerLeft]],
  centreLowerLeft: [[portraitLowerLeft, [115, 271], [100, 249], portraitMidLeft]],
  centreUpperLeft: [[portraitMidLeft, [111, 192], [117, 169], portraitUpperLeft]],
});
