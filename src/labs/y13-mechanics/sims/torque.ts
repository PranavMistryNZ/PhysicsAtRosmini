import { G0 } from './mechCommon';

export const WHEEL_INERTIA = 0.02;
export const BRASS_MASS = 0.25;
export const DROP = 1.5;
export const FRICTION_TORQUE = 0.02;
const SUBSTEPS = 4;
const HISTORY_GAP = 0.05;
const MAX_RUN_SECONDS = 12;

export type TorqueParams = { readonly m: number; readonly r: number; readonly d: number; readonly friction: boolean };
export type TorquePoint = readonly [number, number];
export type TorqueRun = { t: number; th: number; w: number; y: number; fw: number; phase: 'ready' | 'run' | 'pause' | 'done'; hist: TorquePoint[] };

export const newRun = (): TorqueRun => ({ t: 0, th: 0, w: 0, y: 0, fw: 0, phase: 'ready', hist: [] });

/** Radius and distance are stored in cm on the sliders and used in metres here. */
export const toMetres = (p: { m: number; r: number; d: number; friction: boolean }): TorqueParams => ({ ...p, r: p.r / 100, d: p.d / 100 });

export const inertia = (p: TorqueParams) => WHEEL_INERTIA + 2 * BRASS_MASS * p.d * p.d;

const frictionOf = (p: TorqueParams) => (p.friction ? FRICTION_TORQUE : 0);

export const accelerationOf = (run: TorqueRun, p: TorqueParams) => {
  const i = inertia(p);
  const friction = frictionOf(p);
  if (run.y < DROP) {
    const net = p.m * G0 * p.r - friction;
    if (net <= 0 && run.w <= 0) return { alpha: 0, tension: p.m * G0 };

    const alpha = (p.m * G0 * p.r - (run.w > 0 ? friction : 0)) / (i + p.m * p.r * p.r);

    return { alpha, tension: p.m * (G0 - alpha * p.r) };
  }

  return { alpha: run.w > 0 ? -friction / i : 0, tension: 0 };
};

export const advance = (run: TorqueRun, p: TorqueParams, seconds: number) => {
  if (run.phase !== 'run') return;

  const friction = frictionOf(p);
  const h = seconds / 2 / 2;
  for (let k = 0; k < SUBSTEPS; k++) {
    const { alpha } = accelerationOf(run, p);
    const before = run.w;
    run.w = Math.max(0, run.w + alpha * h);
    const mean = (before + run.w) / 2;
    run.th += mean * h;
    if (run.y < DROP) run.y = Math.min(DROP, run.y + mean * p.r * h);
    run.fw += (mean > 0 ? friction : 0) * mean * h;
    run.t += h;
  }
  const last = run.hist[run.hist.length - 1];
  if (!last || run.t - last[0] > HISTORY_GAP) run.hist.push([run.t, run.w]);
  if (run.t > MAX_RUN_SECONDS || (run.y >= DROP && run.w <= 0)) run.phase = 'done';
};
