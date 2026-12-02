import { G0, TAU } from './mechCommon';

export const PAGE_PERIODS = 3;
const SLOW_SCALE = 0.25;
const DAMPING_RATE = 0.35;
const MIN_FREQUENCY_SQUARED = 1e-6;

export type ShmMode = 'spring' | 'pend';
export type ShmParams = { readonly mode: ShmMode; readonly m: number; readonly k: number; readonly l: number; readonly A: number; readonly b: number };
/** The values the 2D lab and the 3D phasor share. */
export type SharedValues = Pick<ShmParams, 'm' | 'k' | 'A'>;
export type ShmDerived = { readonly mode: ShmMode; readonly m: number; readonly k: number; readonly l: number; readonly A: number; readonly w: number; readonly gam: number; readonly wd: number };
export type ShmMoment = { readonly x: number; readonly v: number; readonly a: number };
export type ShmRun = { t: number; playing: boolean; slow: boolean; hist: [number, number, number, number][]; page: number };

export const newRun = (): ShmRun => ({ t: 0, playing: true, slow: false, hist: [], page: 0 });

export const derive = (p: ShmParams): ShmDerived => {
  const w = p.mode === 'spring' ? Math.sqrt(p.k / p.m) : Math.sqrt(G0 / p.l);
  const k = p.mode === 'spring' ? p.k : (p.m * G0) / p.l;
  const gam = p.b * DAMPING_RATE * w;

  return { mode: p.mode, m: p.m, k, l: p.l, A: p.A, w, gam, wd: Math.sqrt(Math.max(w * w - gam * gam, MIN_FREQUENCY_SQUARED)) };
};

export const momentAt = (d: ShmDerived, t: number): ShmMoment => {
  const e = Math.exp(-d.gam * t);
  const x = d.A * e * (Math.cos(d.wd * t) + (d.gam / d.wd) * Math.sin(d.wd * t));
  const v = (-d.A * d.w * d.w * e * Math.sin(d.wd * t)) / d.wd;

  return { x, v, a: -d.w * d.w * x - 2 * d.gam * v };
};

export const periodOf = (d: ShmDerived) => TAU / d.w;

export const dampingWord = (b: number) => (b === 0 ? 'none' : b < 0.35 ? 'light' : b < 0.7 ? 'medium' : 'heavy');

export const advance = (run: ShmRun, d: ShmDerived, seconds: number) => {
  if (!run.playing) return;

  run.t += seconds * (run.slow ? SLOW_SCALE : 1);
  const page = Math.floor(run.t / (PAGE_PERIODS * periodOf(d)));
  if (page !== run.page) {
    run.page = page;
    run.hist = [];
  }
  const s = momentAt(d, run.t);
  run.hist.push([run.t, s.x, s.v, s.a]);
};
