import earthLand from './earthLand.json';

/** Earth frame, unit = Earth radius, z = north. */
export type Vec3 = readonly [x: number, y: number, z: number];
export type GlobeView = { readonly yaw: number; readonly pitch: number };

export const DEGREES = Math.PI / 180;

export const DEFAULT_VIEW: GlobeView = { yaw: 1.66, pitch: 0.35 };

/** The point on the unit sphere at a latitude and longitude in radians. */
export const unitVector = (lat: number, lon: number): Vec3 => [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];

/** Each ring is a flat list of x, y, z unit vectors in the Earth frame. */
export const LAND_RINGS: readonly Float32Array[] = earthLand.map((flat) => {
  const ring = new Float32Array((flat.length / 2) * 3);
  for (let i = 0; i < flat.length / 2; i++) {
    const [lon = 0, lat = 0] = flat.slice(2 * i, 2 * i + 2);
    ring.set(unitVector(lat * DEGREES, lon * DEGREES), 3 * i);
  }

  return ring;
});

/**
 * Turns the point about the north axis by the view yaw plus the Earth's turn, then tilts it by the view pitch.
 * The Earth's turn is 0 for points in the inertial frame (the orbit).
 */
const toView = ([x, y, z]: Vec3, earthTurn: number, { yaw, pitch }: GlobeView) => {
  const turn = yaw + earthTurn;
  const turnedX = x * Math.cos(turn) - y * Math.sin(turn);
  const turnedY = x * Math.sin(turn) + y * Math.cos(turn);

  return { x: turnedX, y: turnedY * Math.sin(pitch) + z * Math.cos(pitch), away: turnedY * Math.cos(pitch) - z * Math.sin(pitch) };
};

export const project = (point: Vec3, earthTurn: number, view: GlobeView) => {
  const { x, y, away } = toView(point, earthTurn, view);

  // A point above the surface is hidden only when it is behind the globe and inside its disc.
  const isHidden = away > 0 && x ** 2 + y ** 2 < 1;

  return { x, y, isFront: !isHidden };
};

/** Largest step, in radians, between points drawn along the edge of the disc. */
const LIMB_STEP = 0.05;
const TURN = 2 * Math.PI;

const pointAt = (ring: Float32Array, index: number): Vec3 => {
  const [x = 0, y = 0, z = 0] = ring.subarray(3 * index, 3 * index + 3);

  return [x, y, z];
};

/**
 * True when the ring runs anticlockwise round its own middle, seen from outside the Earth.
 * Assumes the ring encloses less than a hemisphere, as every land ring does.
 */
const isAnticlockwise = (ring: Float32Array) => {
  const count = ring.length / 3;
  const middle = [0, 0, 0];
  for (let i = 0; i < count; i++) pointAt(ring, i).forEach((value, axis) => (middle[axis] = (middle[axis] ?? 0) + value));

  let turning = 0;
  for (let i = 0; i < count; i++) {
    const [ax, ay, az] = pointAt(ring, i);
    const [bx, by, bz] = pointAt(ring, (i + 1) % count);
    const [mx = 0, my = 0, mz = 0] = middle;
    turning += (ay * bz - az * by) * mx + (az * bx - ax * bz) * my + (ax * by - ay * bx) * mz;
  }

  return turning > 0;
};

/** A point on the unit disc, screen y up. */
export type DiscPoint = { readonly x: number; readonly y: number };
/** A run of coast on the near side, from where it comes over the edge of the disc to where it goes back. Angles are on the edge. */
type Fragment = { readonly points: DiscPoint[]; readonly entry: number; readonly exit: number };

type ViewPoint = ReturnType<typeof toView>;

const isNear = ({ away }: ViewPoint) => away <= 0;
const onEdge = (angle: number): DiscPoint => ({ x: Math.cos(angle), y: Math.sin(angle) });

/** Where the line from a to b crosses the limb plane, pushed out onto the edge of the disc, as an angle. */
const edgeCrossing = (a: ViewPoint, b: ViewPoint) => {
  const t = a.away / (a.away - b.away);

  return Math.atan2(a.y + (b.y - a.y) * t, a.x + (b.x - a.x) * t);
};

/** Cuts a ring into the runs that face the viewer. The ring must cross the edge at least once. */
const nearFragments = (points: readonly ViewPoint[], firstEntry: number) => {
  const fragments: Fragment[] = [];
  let run: { points: DiscPoint[]; entry: number } | undefined;
  for (let step = 0; step < points.length; step++) {
    const a = points[(firstEntry + step) % points.length];
    const b = points[(firstEntry + step + 1) % points.length];
    if (!a || !b) continue;

    if (isNear(a)) run?.points.push({ x: a.x, y: a.y });
    if (isNear(a) === isNear(b)) continue;

    const angle = edgeCrossing(a, b);
    if (isNear(b)) run = { points: [onEdge(angle)], entry: angle };
    else if (run) {
      fragments.push({ ...run, points: [...run.points, onEdge(angle)], exit: angle });
      run = undefined;
    }
  }

  return fragments;
};

/**
 * The parts of a land ring that face the viewer, as closed outlines on the unit disc. Empty when the ring is all on the far side.
 * Where the coast goes round the back, each run joins the next run met along the edge of the disc, keeping the land on the left as the ring does.
 */
export const visibleOutlines = (ring: Float32Array, earthTurn: number, view: GlobeView): DiscPoint[][] => {
  const points = Array.from({ length: ring.length / 3 }, (_, i) => toView(pointAt(ring, i), earthTurn, view));
  const firstEntry = points.findIndex((point, i) => !isNear(point) && isNear(points[(i + 1) % points.length] ?? point));
  if (firstEntry < 0) return points.every(isNear) ? [points.map(({ x, y }) => ({ x, y }))] : [];

  // The view keeps handedness with the viewer outside, so a ring turning anticlockwise on the Earth turns anticlockwise on screen.
  const edgeTurn = isAnticlockwise(ring) ? 1 : -1;
  const turnAlongEdge = (from: number, to: number) => ((((to - from) * edgeTurn) % TURN) + TURN) % TURN;
  const fragments = nearFragments(points, firstEntry);
  const unused = new Set(fragments);
  const outlines: DiscPoint[][] = [];
  for (const first of fragments) {
    const outline: DiscPoint[] = [];
    let fragment = first;
    while (unused.delete(fragment)) {
      const { exit } = fragment;
      const next = fragments.reduce((best, candidate) => (turnAlongEdge(exit, candidate.entry) < turnAlongEdge(exit, best.entry) ? candidate : best));
      const sweep = edgeTurn * turnAlongEdge(exit, next.entry);
      const arcSteps = Math.ceil(Math.abs(sweep) / LIMB_STEP);
      outline.push(...fragment.points, ...Array.from({ length: arcSteps }, (_, i) => onEdge(exit + (sweep * (i + 1)) / arcSteps)));
      fragment = next;
    }
    if (outline.length) outlines.push(outline);
  }

  return outlines;
};

const MIN_RING = 0.55;
/** Below 1 the default orbit sits about halfway out instead of near the Earth. */
const SCREEN_CURVE = 0.5;

/** Screen radius of the orbit ring: the height slider (0 to 1) spreads it from MIN_RING of the lane to all of it. */
export const ringPxOf = (laneRadius: number, slider: number) => laneRadius * (MIN_RING + (1 - MIN_RING) * slider ** SCREEN_CURVE);

/** The slider that gives a ring radius, clamped to the slider's range. */
export const sliderOfRing = (laneRadius: number, ringPx: number) => {
  const fraction = (ringPx / laneRadius - MIN_RING) / (1 - MIN_RING);

  return Math.min(1, Math.max(0, fraction)) ** (1 / SCREEN_CURVE);
};

/** Inertial frame, ascending node on the x axis. */
export const orbitPoint = (r: number, u: number, inclination: number): Vec3 => [r * Math.cos(u), r * Math.sin(u) * Math.cos(inclination), r * Math.sin(u) * Math.sin(inclination)];

/** The point directly below the satellite, as a unit vector in the Earth frame. */
export const groundPoint = (r: number, u: number, inclination: number, earthTurn: number): Vec3 => {
  const [x, y, z] = orbitPoint(r, u, inclination);

  return unitVector(Math.asin(z / r), Math.atan2(y, x) - earthTurn);
};

export const latLonOf = ([x, y, z]: Vec3) => ({ lat: Math.asin(z / Math.hypot(x, y, z)) / DEGREES, lon: Math.atan2(y, x) / DEGREES });
