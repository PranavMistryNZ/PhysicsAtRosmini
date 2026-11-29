import type { PlotPreset } from './plotter';

export const TRACK_LENGTH = 1.3;
export const MAX_TIMINGS = 3;
export const MIN_DISTANCES_TO_PLOT = 2;
const ACCELERATION_PER_BLOCK = 0.15;
const LOUD_REACTION = 0.08;

/** Timings in seconds by distance, the distance held in tenths of a metre so that keys are exact. */
export type Timings = Readonly<Record<number, readonly number[]>>;

export const trolleyAcceleration = (blocks: number) => ACCELERATION_PER_BLOCK * blocks;

/** When the trolley really reaches the mark, from d = at^2 / 2. */
export const trueTime = (distance: number, blocks: number) => Math.sqrt((2 * distance) / trolleyAcceleration(blocks));

export const roundToHundredth = (seconds: number) => Math.round(seconds * 100) / 100;

export const isLoudReaction = (offset: number) => Math.abs(offset) >= LOUD_REACTION;

export const addTiming = (timings: Timings, tenths: number, seconds: number): Timings => ({ ...timings, [tenths]: [...(timings[tenths] ?? []), seconds] });

export const meanOf = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** The distances with at least one timing, nearest first. */
export const timedTenths = (timings: Timings) =>
  Object.keys(timings)
    .map(Number)
    .filter((tenths) => timings[tenths]!.length > 0)
    .toSorted((a, b) => a - b);

/** The plotter data set for the timings: mean time against distance, with the origin added. */
export const trolleyPreset = (timings: Timings, blocks: number): PlotPreset => {
  const tenths = timedTenths(timings);

  return {
    name: 'Your trolley results',
    xName: 'd',
    xUnit: 'm',
    yName: 't',
    yUnit: 's',
    x: [0, ...tenths.map((value) => value / 10)],
    y: [0, ...tenths.map((value) => +meanOf(timings[value]!).toFixed(3))],
    transform: 'sqrt',
    hint: `Theory $t = \\sqrt{\\frac{2}{a}}\\sqrt{d}$. Your slope used ${blocks} block${blocks > 1 ? 's' : ''}.`,
  };
};
