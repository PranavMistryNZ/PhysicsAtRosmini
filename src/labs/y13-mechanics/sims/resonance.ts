import { TAU } from './mechCommon';

export const DRIVE_AMPLITUDE = 0.01;
export const MAX_FREQUENCY = 3;
export const MIN_FREQUENCY = 0.2;
export const LIGHTEST = 0.4;
export const HEAVIEST = 4;
export const HISTORY_SECONDS = 10;
const SUBSTEPS = 20;

export type ResonanceParams = { readonly f0: number; readonly f: number; readonly damping: number };
export type ResonanceRun = { t: number; x: number; v: number; hist: [number, number][]; amp: number };

export const newRun = (): ResonanceRun => ({ t: 0, x: 0, v: 0, hist: [], amp: 0 });

/** Damping rate from the 0 to 1 slider, spread evenly on a log scale. */
export const rateOf = (slider: number) => LIGHTEST * Math.pow(HEAVIEST / LIGHTEST, slider);

/** Steady amplitude of the mass for a driver of frequency `f` (Hz). */
export const steadyAmplitude = (f: number, f0: number, rate: number) => {
  const w = TAU * f;
  const w0 = TAU * f0;

  return (DRIVE_AMPLITUDE * w0 * w0) / Math.sqrt((w0 * w0 - w * w) ** 2 + (rate * w) ** 2);
};

export const advance = (run: ResonanceRun, p: ResonanceParams, seconds: number) => {
  const w = TAU * p.f;
  const w0 = TAU * p.f0;
  const rate = rateOf(p.damping);
  const h = seconds / SUBSTEPS;
  for (let i = 0; i < SUBSTEPS; i++) {
    const support = DRIVE_AMPLITUDE * Math.cos(w * run.t);
    run.v += (-w0 * w0 * (run.x - support) - rate * run.v) * h;
    run.x += run.v * h;
    run.t += h;
  }
  run.hist.push([run.t, run.x]);
  while (run.hist.length && run.t - (run.hist[0]?.[0] ?? run.t) > HISTORY_SECONDS) run.hist.shift();

  const window = Math.max(1 / p.f, 0.5) * 1.05;
  run.amp = run.hist.reduce((m, q) => (run.t - q[0] <= window ? Math.max(m, Math.abs(q[1])) : m), 0);
};

export const dampingWord = (slider: number) => (slider < 0.2 ? 'very light' : slider < 0.45 ? 'light' : slider < 0.75 ? 'medium' : 'heavy');
