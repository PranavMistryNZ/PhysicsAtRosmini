import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { texNumber } from '../../../simulation/texNumber';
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

const f = (value: number) => texNumber(value, 3);

export const resonanceWorking = (p: ResonanceParams): WorkingStep[] => {
  const rate = rateOf(p.damping);
  const T0 = 1 / p.f0;
  const ratio = p.f / p.f0;
  const amplitude = steadyAmplitude(p.f, p.f0, rate);
  const peak = steadyAmplitude(p.f0, p.f0, rate);
  const atResonance = Math.abs(ratio - 1) < 0.05;

  return [
    { title: 'Natural frequency', text: `$f_0 = \\dfrac{1}{T_0}$, so $T_0 = \\dfrac{1}{${f(p.f0)}} = ${f(T0)}\\ \\text{s}$.` },
    { title: 'Driver frequency', text: `The driver runs at $f = ${f(p.f)}\\ \\text{Hz}$, so $\\dfrac{f}{f_0} = \\dfrac{${f(p.f)}}{${f(p.f0)}} = ${f(ratio)}$.` },
    { title: 'Steady amplitude', text: `After the start-up, the mass swings with amplitude $${f(amplitude * 100)}\\ \\text{cm}$ for a driver amplitude of ${f(DRIVE_AMPLITUDE * 100)} cm.` },
    { title: 'Magnification', text: `$\\dfrac{A_{\\text{mass}}}{A_{\\text{driver}}} = \\dfrac{${f(amplitude * 100)}}{${f(DRIVE_AMPLITUDE * 100)}} = ${f(amplitude / DRIVE_AMPLITUDE)}$. The largest possible at this damping is ${f(peak / DRIVE_AMPLITUDE)}.` },
    { title: 'Resonance condition', text: atResonance ? '$f \\approx f_0$: the driver pushes in step with the motion, so energy goes in each cycle and the amplitude is at its largest.' : '$f \\ne f_0$: the driving force is out of step with the motion, so little energy is transferred and the amplitude stays small.' },
    { title: 'Exam tip', text: 'Resonance needs the driving frequency to match the natural frequency. More damping lowers and widens the peak but does not move it much.' },
  ];
};

export const dampingWord = (slider: number) => (slider < 0.2 ? 'very light' : slider < 0.45 ? 'light' : slider < 0.75 ? 'medium' : 'heavy');
