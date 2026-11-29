import type { PlotPreset } from './plotter';

export const RADIANS_PER_DEGREE = Math.PI / 180;
const MIN_INDEX = 1.47;
const INDEX_SPREAD = 0.06;
/** How far a typed reading may be from the true angle, in degrees. */
export const READING_TOLERANCE = 2.5;
export const GOOD_GRAPH_READINGS = 5;
export const MIN_READINGS_TO_PLOT = 2;

export type Reading = { readonly incidence: number; readonly refraction: number };

/** The refractive index of this virtual block, a little different each visit. */
export const randomIndex = (random: () => number = Math.random) => MIN_INDEX + random() * INDEX_SPREAD;

/** The angle of refraction in degrees, from sin i = n sin r. */
export const refractionAngle = (incidence: number, index: number) => Math.asin(Math.sin(incidence * RADIANS_PER_DEGREE) / index) / RADIANS_PER_DEGREE;

const sine = (degrees: number) => +Math.sin(degrees * RADIANS_PER_DEGREE).toFixed(3);

/** The plotter data set for the readings: sin i against sin r, with the origin added. */
export const snellPreset = (readings: readonly Reading[]): PlotPreset => ({
  name: "Your Snell's law results",
  xName: 'sinθ_{r}',
  xUnit: '',
  yName: 'sinθ_{i}',
  yUnit: '',
  x: [0, ...readings.map((reading) => sine(reading.refraction))],
  y: [0, ...readings.map((reading) => sine(reading.incidence))],
  transform: 'x',
  hint: 'Theory $\\sin\\theta_{i} = n\\sin\\theta_{r}$: the gradient is the refractive index of your block.',
});

/** Adds a reading, keeping the table sorted by angle of incidence. */
export const addReading = (readings: readonly Reading[], reading: Reading) => [...readings, reading].toSorted((a, b) => a.incidence - b.incidence);
