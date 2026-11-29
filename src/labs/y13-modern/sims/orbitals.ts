export type OrbitalName = '1s' | '2s' | '2p' | '3s' | '3p' | '3d';

export type Vec3 = readonly [number, number, number];

export type Orbital = {
  readonly name: OrbitalName;
  /** Energy level. */
  readonly level: 1 | 2 | 3;
  /** |psi|^2 up to a constant, at a position in Bohr radii and its distance from the nucleus. */
  readonly density: (x: number, y: number, z: number, r: number) => number;
};

export const ORBITALS: readonly Orbital[] = [
  { name: '1s', level: 1, density: (_x, _y, _z, r) => Math.exp(-2 * r) },
  {
    name: '2s',
    level: 2,
    density: (_x, _y, _z, r) => {
      const radial = 2 - r;

      return radial * radial * Math.exp(-r);
    },
  },
  { name: '2p', level: 2, density: (_x, _y, z, r) => z * z * Math.exp(-r) },
  {
    name: '3s',
    level: 3,
    density: (_x, _y, _z, r) => {
      const radial = 27 - 18 * r + 2 * r * r;

      return radial * radial * Math.exp((-2 * r) / 3);
    },
  },
  {
    name: '3p',
    level: 3,
    density: (_x, _y, z, r) => {
      const radial = 6 - r;

      return z * z * radial * radial * Math.exp((-2 * r) / 3);
    },
  },
  {
    name: '3d',
    level: 3,
    density: (_x, _y, z, r) => {
      const angular = 3 * z * z - r * r;

      return angular * angular * Math.exp((-2 * r) / 3);
    },
  },
];

export const DOT_COUNT = 1800;
/** Furthest distance sampled, in Bohr radii. */
export const MAX_RADIUS = 40;

const PROPOSAL_RATE = 0.3;
const PROBE_COUNT = 20000;
const PROBE_MARGIN = 1.1;
const MAX_TRIES = 3_000_000;

const randomDirection = (random: () => number): Vec3 => {
  const z = random() * 2 - 1;
  const angle = random() * 2 * Math.PI;
  const flat = Math.sqrt(1 - z * z);

  return [flat * Math.cos(angle), flat * Math.sin(angle), z];
};

const randomRadius = (random: () => number) => -Math.log(random()) / PROPOSAL_RATE;

/** Dots whose density follows |psi|^2, found by rejection sampling against an exponential in r. */
export const sampleOrbital = (orbital: Orbital, random: () => number, count = DOT_COUNT): Vec3[] => {
  const weight = (direction: Vec3, r: number) => {
    const [x, y, z] = direction;

    return (orbital.density(x * r, y * r, z * r, r) * r * r) / (PROPOSAL_RATE * Math.exp(-PROPOSAL_RATE * r));
  };

  let largest = 0;
  for (let i = 0; i < PROBE_COUNT; i++) {
    const r = randomRadius(random);
    if (r <= MAX_RADIUS) largest = Math.max(largest, weight(randomDirection(random), r));
  }
  largest *= PROBE_MARGIN;

  const dots: Vec3[] = [];
  for (let tries = 0; dots.length < count && tries < MAX_TRIES; tries++) {
    const direction = randomDirection(random);
    const r = randomRadius(random);
    if (r > MAX_RADIUS || random() * largest >= weight(direction, r)) continue;

    dots.push([direction[0] * r, direction[1] * r, direction[2] * r]);
  }

  return dots;
};
