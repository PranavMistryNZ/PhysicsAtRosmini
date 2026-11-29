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

const HALF_STEP_COUNT = 2;

export const snapToHalf = (value: number, max: number): number => Math.max(0, Math.min(max, Math.round(value * HALF_STEP_COUNT) / HALF_STEP_COUNT));

export const randomPositions = (random: () => number): GridPoint[] =>
  DEFAULT_POSITIONS.map(() => [Math.round(random() * GRID_WIDTH * 2) / 2, Math.round(random() * GRID_HEIGHT * 2) / 2]);

export const randomMasses = (random: () => number) => DEFAULT_MASSES.map(() => (Math.round(random() * 8) + 2) / 2);
