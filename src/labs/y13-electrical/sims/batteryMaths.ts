export type Cell = { readonly emf: number; readonly internal: number; readonly load: number };
export type Point = readonly [current: number, volts: number];

export const COMPARE_CELLS = [
  { internal: 0.2, color: '#5fd39a', tag: 'good' },
  { internal: 4, color: '#ff8a7a', tag: 'poor' },
] as const;

export const batteryReadings = ({ emf, internal, load }: Cell) => {
  const current = emf / (load + internal);

  return { current, volts: current * load, lost: current * internal };
};

/** Least-squares line V = intercept + gradient * I, or undefined with fewer than 3 points or no spread. */
export const fitLine = (points: readonly Point[]) => {
  const count = points.length;
  if (count < 3) return undefined;

  const sumX = points.reduce((sum, [x]) => sum + x, 0);
  const sumY = points.reduce((sum, [, y]) => sum + y, 0);
  const sumXX = points.reduce((sum, [x]) => sum + x * x, 0);
  const sumXY = points.reduce((sum, [x, y]) => sum + x * y, 0);
  const spread = count * sumXX - sumX * sumX;
  if (Math.abs(spread) < 1e-12) return undefined;

  const gradient = (count * sumXY - sumX * sumY) / spread;

  return { gradient, intercept: (sumY - gradient * sumX) / count };
};

/** Random mystery battery: emf in 0.5 V steps, internal resistance in 0.1 ohm steps. */
export const mysteryCell = (random: () => number = Math.random) => ({
  emf: Math.round((3 + random() * 7) * 2) / 2,
  internal: Math.round((0.5 + random() * 2.5) * 10) / 10,
});

/** How fast the charges drift on screen. */
export const dotSpeed = ({ emf, internal, load }: Cell) => emf / (load + internal) / (emf / (0.2 + internal)) * 1.5;
