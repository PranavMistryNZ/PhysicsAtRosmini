import { gauss, type Random } from '../../simulation/random';

export type AtomModel = 'rutherford' | 'thomson';

export type Alpha = { x: number; y: number; vx: number; vy: number; trail: [number, number][] };

export type FoilCounts = { fired: number; straight: number; medium: number; back: number };

export type FoilSize = { readonly width: number; readonly height: number };

export const NO_COUNTS: FoilCounts = { fired: 0, straight: 0, medium: 0, back: 0 };

const SPEED = 240;
const FORCE_CONSTANT = 0.3 * SPEED * SPEED;
/** The nearest atom only acts: the others are screened by their electrons. */
const FORCE_RANGE = 60;
const THOMSON_RANGE_SQUARED = 40 * 40;
const THOMSON_KICK = 3;
const SUB_STEPS = 24;
const STRAIGHT_BELOW_DEGREES = 10;
const BACK_ABOVE_DEGREES = 90;
const SOURCE_X = 26;
const ATOM_SPACING = 80;
const SECOND_COLUMN_OFFSET = 34;
const TRAIL_LENGTH = 40;
/** Keeps the force finite for a particle exactly on a nucleus. */
const SOFTENING = 0.02;

/** Two staggered columns of atoms. */
export const atomPositions = ({ width, height }: FoilSize): [number, number][] => {
  const firstColumn = width * 0.52;
  const atoms: [number, number][] = [];
  for (const column of [0, 1]) {
    for (let y = (column ? ATOM_SPACING / 2 : 0) + 10; y < height; y += ATOM_SPACING) atoms.push([firstColumn + column * SECOND_COLUMN_OFFSET, y]);
  }

  return atoms;
};

export const launch = ({ height }: FoilSize, random: Random = Math.random): Alpha => ({
  x: SOURCE_X,
  y: height / 2 + (random() - 0.5) * height * 0.7,
  vx: SPEED,
  vy: 0,
  trail: [],
});

const nearest = (alpha: Alpha, atoms: readonly [number, number][]) => {
  let closest = atoms[0] ?? [0, 0];
  let distanceSquared = Infinity;
  for (const atom of atoms) {
    const candidate = (alpha.x - atom[0]) ** 2 + (alpha.y - atom[1]) ** 2;
    if (candidate < distanceSquared) {
      distanceSquared = candidate;
      closest = atom;
    }
  }

  return { closest, distanceSquared };
};

/** Moves one alpha particle for dt seconds under the chosen model. */
export const moveAlpha = (alpha: Alpha, dt: number, atoms: readonly [number, number][], model: AtomModel, random: Random = Math.random) => {
  const step = dt / SUB_STEPS;
  for (let sub = 0; sub < SUB_STEPS; sub++) {
    const { closest, distanceSquared } = nearest(alpha, atoms);
    let ax = 0;
    let ay = 0;

    if (model === 'rutherford') {
      const softened = distanceSquared + SOFTENING;
      const distance = Math.sqrt(softened);
      if (distance < FORCE_RANGE) {
        const force = FORCE_CONSTANT / softened;
        ax = (force * (alpha.x - closest[0])) / distance;
        ay = (force * (alpha.y - closest[1])) / distance;
      }
    } else if (distanceSquared < THOMSON_RANGE_SQUARED && sub === 0) {
      alpha.vy += gauss(random) * THOMSON_KICK;
    }

    alpha.vx += ax * step;
    alpha.vy += ay * step;
    alpha.x += alpha.vx * step;
    alpha.y += alpha.vy * step;
  }

  alpha.trail.push([alpha.x, alpha.y]);
  if (alpha.trail.length > TRAIL_LENGTH) alpha.trail.shift();
};

export const hasLeft = (alpha: Alpha, { width, height }: FoilSize) => !(alpha.x > 8 && alpha.x < width + 4 && alpha.y > -4 && alpha.y < height + 4);

/** The counts after one particle has left, sorted by its final angle from the beam. */
export const countLeaver = (counts: FoilCounts, alpha: Alpha): FoilCounts => {
  const degrees = (Math.atan2(Math.abs(alpha.vy), alpha.vx) * 180) / Math.PI;
  const fired = counts.fired + 1;

  if (degrees < STRAIGHT_BELOW_DEGREES) return { ...counts, fired, straight: counts.straight + 1 };
  if (degrees <= BACK_ABOVE_DEGREES) return { ...counts, fired, medium: counts.medium + 1 };

  return { ...counts, fired, back: counts.back + 1 };
};

const VERDICT_AFTER = 30;

export type Verdict = { readonly severity: 'info' | 'success' | 'error'; readonly text: string };

export const verdict = (counts: FoilCounts, model: AtomModel): Verdict => {
  if (counts.fired < VERDICT_AFTER) {
    return { severity: 'info', text: 'Watch which model matches the real results: most straight through, a few deflected a lot, a very few bounced back.' };
  }
  if (model === 'rutherford') {
    return {
      severity: 'success',
      text: "Rutherford's model matches: most go straight through, a few are deflected a lot and some bounce back off the tiny, massive, positive nucleus.",
    };
  }

  return {
    severity: 'error',
    text: "Thomson's model can't explain the real results: the spread-out positive charge only nudges the alpha particles, so none are deflected by large angles or bounce back.",
  };
};
