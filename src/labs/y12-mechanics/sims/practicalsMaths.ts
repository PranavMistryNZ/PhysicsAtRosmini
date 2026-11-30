import { fmt } from '../../../simulation/format';
import { GRAVITY } from './signed';

export const SPRING_CONSTANTS = [16, 20, 25, 32, 40];
export const ZERO_READING_CM = 8;
export const PROPORTIONAL_LIMIT = 0.22;
export const MAX_LOAD_KG = 0.5;
export const LOAD_STEP_KG = 0.05;
const HOOKE_TOLERANCE = 0.06;
const PASTLIMIT_STIFFENING = 3;

export const RULER_MASS = 0.1;
export const LOAD_POSITION = 0.2;
export const MAX_METER_NEWTONS = 10;

export type Random = () => number;
export type Reading = { readonly x: number; readonly y: number; readonly isUsed: boolean };

const noise = (amplitude: number, random: Random) => (random() * 2 - 1) * amplitude;

/** Extension in metres: straight line up to the limit, then the spring stretches faster. */
export const extensionOf = (force: number, springConstant: number) => {
  const extension = force / springConstant;

  return extension <= PROPORTIONAL_LIMIT ? extension : extension + PASTLIMIT_STIFFENING * (extension - PROPORTIONAL_LIMIT) ** 2;
};

export const rulerReading = (loadKg: number, springConstant: number, random: Random = Math.random) =>
  Math.round((ZERO_READING_CM + extensionOf(loadKg * GRAVITY, springConstant) * 100 + noise(0.1, random)) * 10) / 10;

export const newSpringConstant = (current: number, random: Random = Math.random) => {
  const others = SPRING_CONSTANTS.filter((value) => value !== current);

  return others[Math.floor(random() * others.length)] ?? SPRING_CONSTANTS[0] ?? current;
};

/** Least squares gradient of a line through the origin, using only the ticked readings. */
export const gradientThroughOrigin = (readings: readonly Reading[], minimum: number) => {
  const used = readings.filter((reading) => reading.isUsed);
  if (used.length < minimum) return null;

  return used.reduce((sum, { x, y }) => sum + x * y, 0) / used.reduce((sum, { x }) => sum + x * x, 0);
};

export const hookeVerdict = (guess: number, springConstant: number) => {
  const error = Math.abs(guess - springConstant) / springConstant;
  const isClose = error <= HOOKE_TOLERANCE;
  const text = isClose
    ? `Excellent: the true value is ${springConstant} N m⁻¹, so you're within ${fmt(error * 100, 2)}%.`
    : `The true value is ${springConstant} N m⁻¹ (you're ${fmt(error * 100, 2)}% out). Check that extensions are in metres and that you only used the straight part of the graph.`;

  return { isClose, text };
};

export const hookeNote = (gradient: number | null, isBent: boolean) => {
  if (gradient === null) return 'Record at least three readings to draw a best-fit line.';
  if (isBent) return 'Some points curve away from the line: the spring has gone past its limit of proportionality. Untick those rows so the best-fit line only uses the straight part.';

  return `The best-fit line goes through the origin. Its gradient is $\\frac{\\text{force}}{\\text{extension}} = k = ${fmt(gradient)}\\,\\mathrm{N\\,m^{-1}}$.`;
};

export const isPastLimit = (force: number, springConstant: number) => force / springConstant > PROPORTIONAL_LIMIT;

/** Force the meter reads, in newtons, to hold the ruler level with the meter at distance d metres. */
export const meterForce = (loadGrams: number, distance: number) => ((loadGrams / 1000) * GRAVITY * LOAD_POSITION + RULER_MASS * GRAVITY * 0.5) / distance;

export const torqueReading = (loadGrams: number, distance: number, random: Random = Math.random) =>
  Math.round((meterForce(loadGrams, distance) + noise(0.05, random)) * 10) / 10;

export const torqueNote = (isInverse: boolean, readings: readonly { readonly d: number; readonly force: number }[], loadGrams: number) => {
  if (isInverse) {
    const points = readings.map(({ d, force }): Reading => ({ x: d, y: 1 / force, isUsed: true }));
    const gradient = gradientThroughOrigin(points, 3);
    if (gradient === null) return 'Record at least three readings.';
    const total = (loadGrams / 1000) * GRAVITY * LOAD_POSITION + RULER_MASS * GRAVITY * 0.5;

    return `A straight line through the origin, so $\\frac{1}{F} \\propto d$, which means $F \\times d$ is constant. Gradient = ${fmt(gradient)} N⁻¹ m⁻¹, so the total clockwise torque $= \\frac{1}{\\text{gradient}} = ${fmt(1 / gradient)}\\,\\mathrm{N\\,m}$. Check: load ${fmt((loadGrams / 1000) * GRAVITY)} N × 0.20 m + ruler ${fmt(RULER_MASS * GRAVITY)} N × 0.50 m = ${fmt(total)} N m.`;
  }
  if (readings.length < 3) return 'Record readings at several positions, from 30 cm to 100 cm.';

  return `F falls as d increases, but not in a straight line: doubling d halves F. Multiply each pair: F × d ≈ ${fmt(meanProduct(readings))} N m every time. Switch to 1/F against d to turn this curve into a straight line.`;
};

export const meanProduct = (readings: readonly { readonly d: number; readonly force: number }[]) =>
  readings.length ? readings.reduce((sum, { d, force }) => sum + d * force, 0) / readings.length : 0;
