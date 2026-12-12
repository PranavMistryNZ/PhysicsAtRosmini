import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { texNumber } from '../../../simulation/texNumber';
import { TAU } from './mechCommon';

export const PERIODS_SHOWN = 6;

export type DampingKind = 'none' | 'light' | 'heavy' | 'critical' | 'over';

/** Damping ratio of each kind. */
export const RATIOS: Record<DampingKind, number> = { none: 0, light: 0.05, heavy: 0.18, critical: 1, over: 2.5 };
export const NAMES: Record<DampingKind, string> = { none: 'No damping', light: 'Light damping', heavy: 'Heavy damping', critical: 'Critical damping', over: 'Over-damping' };
export const KINDS = Object.keys(RATIOS) as DampingKind[];

export type DampingRun = { t: number; running: boolean };

export const newRun = (): DampingRun => ({ t: 0, running: true });

/** Displacement from rest at +A for damping ratio `z`, natural angular frequency `w0`. */
export const displacementAt = (z: number, w0: number, A: number, t: number) => {
  if (z === 0) return A * Math.cos(w0 * t);

  const g = z * w0;
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z);

    return A * Math.exp(-g * t) * (Math.cos(wd * t) + (g / wd) * Math.sin(wd * t));
  }
  if (z === 1) return A * (1 + w0 * t) * Math.exp(-w0 * t);

  const s = w0 * Math.sqrt(z * z - 1);

  return (A / (2 * s)) * ((g + s) * Math.exp(-(g - s) * t) - (g - s) * Math.exp(-(g + s) * t));
};

/** The period to mark on the graph: the damped period for an oscillating case, the natural period otherwise. */
export const markedPeriod = (z: number, T: number) => (z > 0 && z < 1 ? T / Math.sqrt(1 - z * z) : T);

export const advance = (run: DampingRun, T: number, seconds: number) => {
  if (!run.running) return;

  run.t += seconds;
  if (run.t >= PERIODS_SHOWN * T) {
    run.t = PERIODS_SHOWN * T;
    run.running = false;
  }
};

export const naturalOmega = (T: number) => TAU / T;

const f = (value: number) => texNumber(value, 3);

export const dampingWorking = (kind: DampingKind, T: number, A: number, t: number): WorkingStep[] => {
  const z = RATIOS[kind];
  const w0 = naturalOmega(T);
  const Td = markedPeriod(z, T);
  const x = displacementAt(z, w0, A, t);
  const ratio = Math.exp(-z * w0 * Td);
  const omega: WorkingStep = { title: 'Angular frequency', text: `$\\omega = \\dfrac{2\\pi}{T} = \\dfrac{2\\pi}{${f(T)}} = ${f(w0)}\\ \\text{rad s}^{-1}$ (natural, undamped).` };
  const displacement: WorkingStep = { title: 'Displacement now', text: `At $t = ${f(t)}\\ \\text{s}$ the sim gives $x = ${f(x * 100)}\\ \\text{cm}$ from equilibrium.` };
  const tip: WorkingStep = { title: 'Exam tip', text: 'Damping removes energy as heat. State the effect on the amplitude and say the period is unchanged, or only slightly longer when damping is heavy.' };

  if (z === 0) return [omega, { title: 'Amplitude', text: `No energy is lost, so every peak stays at $A = ${f(A * 100)}\\ \\text{cm}$ and $T = ${f(T)}\\ \\text{s}$.` }, displacement, tip];
  if (z < 1) {
    return [
      omega,
      { title: 'Period', text: `The period stays almost the same: $T_d = \\dfrac{T}{\\sqrt{1 - \\zeta^{2}}} = ${f(Td)}\\ \\text{s}$ with $\\zeta = ${f(z)}$.` },
      { title: 'Amplitude each period', text: `Each peak is $e^{-\\zeta\\omega T_d} = ${f(ratio)}$ of the one before, so after one period $A$ falls from ${f(A * 100)} cm to ${f(A * ratio * 100)} cm.` },
      { title: 'Half-life', text: `The amplitude halves after $\\dfrac{\\ln 2}{\\zeta\\omega T_d} = ${f(Math.log(2) / (z * w0 * Td))}$ periods.` },
      displacement,
      tip,
    ];
  }
  if (z === 1) return [omega, { title: 'Critical damping', text: `The system returns to equilibrium fastest, in about one period ($${f(T)}\\ \\text{s}$), without crossing it.` }, displacement, tip];

  return [omega, { title: 'Over-damping', text: 'The system creeps back without oscillating and takes longer than critical damping, so no period can be measured.' }, displacement, tip];
};
