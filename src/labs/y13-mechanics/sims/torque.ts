import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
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

/** Exam working for the hanging mass falling the whole drop from rest. */
export const torqueWorking = (p: TorqueParams): WorkingStep[] => {
  const i = inertia(p);
  const friction = frictionOf(p);
  const weightTorque = p.m * G0 * p.r;
  const alpha = Math.max(0, (weightTorque - friction) / (i + p.m * p.r * p.r));
  const tension = p.m * (G0 - alpha * p.r);
  const a = alpha * p.r;
  const fallTime = a > 0 ? Math.sqrt((2 * DROP) / a) : Infinity;
  const finalOmega = alpha * fallTime;
  const speed = finalOmega * p.r;
  const frictionWork = friction * (finalOmega * fallTime) / 2;

  return [
    { title: 'Rotational inertia', text: `$I = I_{\\text{wheel}} + 2m_{b}d^{2} = ${texNumber(WHEEL_INERTIA)} + 2 \\times ${texNumber(BRASS_MASS)} \\times ${texNumber(p.d)}^{2} = ${texNumber(i)}\\,\\mathrm{kg\\,m^{2}}$ (distance in metres).` },
    { title: 'Equations', text: `Hanging mass: $mg - T = ma$. Wheel: $\\tau = Tr = I\\alpha$ with $a = r\\alpha$. So $\\alpha = \\dfrac{mgr${p.friction ? ' - \\tau_{f}' : ''}}{I + mr^{2}}$.` },
    { title: 'Angular acceleration', text: `$\\alpha = \\dfrac{${texNumber(weightTorque)}${p.friction ? ` - ${texNumber(friction)}` : ''}}{${texNumber(i)} + ${texNumber(p.m * p.r * p.r)}} = ${texNumber(alpha)}\\,\\mathrm{rad\\,s^{-2}}$.` },
    { title: 'Tension and torque', text: `$T = m(g - r\\alpha) = ${texNumber(tension)}\\,\\mathrm{N}$ (less than the weight $${texNumber(p.m * G0)}\\,\\mathrm{N}$ because the mass accelerates down). $\\tau = Tr = ${texNumber(tension * p.r)}\\,\\mathrm{N\\,m}$.` },
    ...(a > 0
      ? [
          { title: 'At the floor', text: `$h = \\tfrac{1}{2}at^{2}$ gives $t = ${texNumber(fallTime)}\\,\\mathrm{s}$, so $\\omega = \\alpha t = ${texNumber(finalOmega)}\\,\\mathrm{rad\\,s^{-1}}$ and $v = r\\omega = ${texNumber(speed)}\\,\\mathrm{m\\,s^{-1}}$.` },
          { title: 'Energy check', text: `$mgh = ${texNumber(p.m * G0 * DROP)}\\,\\mathrm{J}$ and $\\tfrac{1}{2}mv^{2} + \\tfrac{1}{2}I\\omega^{2} = ${texNumber(0.5 * p.m * speed * speed)} + ${texNumber(0.5 * i * finalOmega * finalOmega)}${p.friction ? ` + ${texNumber(frictionWork)}` : ''}\\,\\mathrm{J}$.` },
        ]
      : [{ title: 'No motion', text: 'The weight torque does not beat friction, so the wheel does not turn.' }]),
    { title: 'Exam tip', text: 'Brass masses further out raise $I$, so $\\alpha = \\tau/I$ falls for the same hanging mass. Use $T$, not $mg$, for the torque.' },
  ];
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
