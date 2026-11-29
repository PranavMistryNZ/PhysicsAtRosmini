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
