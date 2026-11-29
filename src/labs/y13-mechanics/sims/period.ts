import { G0, TAU } from './mechCommon';

export type PeriodMode = 'spring' | 'pend';
export type Random = () => number;
export type Reading = { readonly x: number; readonly T: number };
export type PeriodRun = { pts: Reading[]; last: { x: number; t10: number } | undefined; mystery: boolean; k: number; g: number; reveal: string; t: number };

export const RANGES = {
  spring: { min: 0.1, max: 1, step: 0.05, start: 0.2 },
  pend: { min: 0.2, max: 2, step: 0.1, start: 0.5 },
} as const;
export const SPRING_CONSTANT = 25;
export const PLANETS = [1.6, 3.7, 8.9, 24.8];
const READING_ERROR = 0.12;
const NOISE_SAMPLES = 6;
const MYSTERY_K_MIN = 10;
const MYSTERY_K_SPAN = 50;

export const newRun = (): PeriodRun => ({ pts: [], last: undefined, mystery: false, k: SPRING_CONSTANT, g: G0, reveal: '', t: 0 });

export const periodOf = (mode: PeriodMode, x: number, run: PeriodRun) => TAU * Math.sqrt(x / (mode === 'spring' ? run.k : run.g));

/** Ten oscillations timed by hand: the true time plus a bell-shaped reaction-time error. */
export const record = (run: PeriodRun, mode: PeriodMode, x: number, random: Random) => {
  let sum = 0;
  for (let i = 0; i < NOISE_SAMPLES; i++) sum += random();
  const t10 = 10 * periodOf(mode, x, run) + (sum - NOISE_SAMPLES / 2) * READING_ERROR;
  run.last = { x, t10 };
  run.pts.push({ x, T: t10 / 10 });
};

export const reset = (run: PeriodRun) => {
  run.pts = [];
  run.last = undefined;
};

export const clearReadings = (run: PeriodRun, mode: PeriodMode) => {
  run.reveal = run.mystery ? `The mystery value was ${mode === 'spring' ? `${run.k} N m⁻¹.` : `$g$ = ${run.g} m s⁻².`}` : '';
  run.mystery = false;
  reset(run);
};

export const setMystery = (run: PeriodRun, mode: PeriodMode, random: Random) => {
  run.reveal = '';
  reset(run);
  run.mystery = true;
  if (mode === 'spring') run.k = Math.round(MYSTERY_K_MIN + random() * MYSTERY_K_SPAN);
  else run.g = PLANETS[Math.floor(random() * PLANETS.length)] ?? G0;
};

export const changeMode = (run: PeriodRun) => {
  reset(run);
  Object.assign(run, { mystery: false, k: SPRING_CONSTANT, g: G0 });
};

/** Gradient of the best-fit line through the origin for T squared against x. */
export const gradientOf = (pts: readonly Reading[]) => {
  const sxy = pts.reduce((s, q) => s + q.x * q.T * q.T, 0);
  const sxx = pts.reduce((s, q) => s + q.x * q.x, 0);

  return sxy / sxx;
};
