import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';

export const GRID_WIDTH = 10;
export const GRID_HEIGHT = 6;
export const DEFAULT_POSITIONS: readonly (readonly [number, number])[] = [
  [2, 2],
  [7, 2],
  [5, 5],
];
export const DEFAULT_MASSES = [2, 2, 0] as const;

export type GridPoint = readonly [number, number];

/** The mass-weighted mean position. Undefined when every mass is zero. */
export const centreOf = (masses: readonly number[], positions: readonly GridPoint[]) => {
  const total = masses.reduce((sum, m) => sum + m, 0);
  if (total <= 0) return undefined;

  return {
    total,
    x: positions.reduce((sum, p, i) => sum + (masses[i] ?? 0) * p[0], 0) / total,
    y: positions.reduce((sum, p, i) => sum + (masses[i] ?? 0) * p[1], 0) / total,
  };
};

/** Exam working for the masses now on the grid. */
export const centreOfMassWorking = (masses: readonly number[], positions: readonly GridPoint[]): WorkingStep[] => {
  const active = [0, 1, 2].filter((i) => masses[i]);
  const centre = centreOf(masses, positions);
  const formula: WorkingStep = { title: 'Formula', text: '$x_{\\text{cm}} = \\dfrac{\\Sigma mx}{\\Sigma m}$ and $y_{\\text{cm}} = \\dfrac{\\Sigma my}{\\Sigma m}$. Do each coordinate separately.' };
  if (!centre) return [formula, { title: 'Masses', text: 'Give at least one mass a value above zero, then substitute.' }, { title: 'Sense check', text: 'The centre of mass is never outside the masses.' }, { title: 'Exam tip', text: 'Write the formula first, then the numbers.' }];

  const sum = (k: 0 | 1) => active.map((i) => `${texNumber(masses[i] ?? 0)} \\times ${texNumber(positions[i]?.[k] ?? 0)}`).join(' + ');
  const bottom = active.map((i) => texNumber(masses[i] ?? 0)).join(' + ');
  const { x, y, total } = centre;
  const [a, b] = active;
  const steps: WorkingStep[] = [
    formula,
    { title: 'Total mass', text: `$\\Sigma m = ${bottom} = ${texNumber(total)}\\,\\mathrm{kg}$.` },
    { title: 'x coordinate', text: `$x_{\\text{cm}} = \\dfrac{${sum(0)}}{${texNumber(total)}} = ${texNumber(x)}\\,\\mathrm{m}$.` },
    { title: 'y coordinate', text: `$y_{\\text{cm}} = \\dfrac{${sum(1)}}{${texNumber(total)}} = ${texNumber(y)}\\,\\mathrm{m}$.` },
  ];
  if (active.length === 2 && a !== undefined && b !== undefined) {
    const [pa, pb] = [positions[a] ?? [0, 0], positions[b] ?? [0, 0]];
    const apart = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]);
    const fromA = Math.hypot(pa[0] - x, pa[1] - y);
    steps.push({ title: 'Sense check', text: `$m_${a + 1}d_${a + 1} = ${texNumber((masses[a] ?? 0) * fromA)}$ and $m_${b + 1}d_${b + 1} = ${texNumber((masses[b] ?? 0) * (apart - fromA))}$ (kg m): equal, so the centre of mass lies on the line between them, nearer the heavier mass.` });
  } else steps.push({ title: 'Sense check', text: 'The centre of mass lies inside the shape the masses make, pulled towards the heavier ones.' });
  steps.push({ title: 'Exam tip', text: 'Give the answer as a pair of coordinates with units, and show each coordinate on its own line.' });

  return steps;
};

const HALF_STEP_COUNT = 2;

export const snapToHalf = (value: number, max: number): number => Math.max(0, Math.min(max, Math.round(value * HALF_STEP_COUNT) / HALF_STEP_COUNT));

export const randomPositions = (random: () => number): GridPoint[] =>
  DEFAULT_POSITIONS.map(() => [Math.round(random() * GRID_WIDTH * 2) / 2, Math.round(random() * GRID_HEIGHT * 2) / 2]);

export const randomMasses = (random: () => number) => DEFAULT_MASSES.map(() => (Math.round(random() * 8) + 2) / 2);
