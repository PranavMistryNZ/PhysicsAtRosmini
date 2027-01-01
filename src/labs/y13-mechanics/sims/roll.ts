import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { G0 } from './mechCommon';

const TIME_SCALE = 0.7;
const TIE_TOLERANCE = 1e-9;
export const RAMP_ANGLE = (20 * Math.PI) / 180;
export const MIN_HEIGHT = 0.3;
export const MAX_HEIGHT = 2;

/** `k` is the rotational inertia as a fraction of m r squared. */
export type Shape = { readonly id: string; readonly name: string; readonly k: number; readonly kTex: string; readonly color: string };

export const SHAPES = [
  { id: 'solid-sphere', name: 'Solid sphere', k: 2 / 5, kTex: '\\tfrac{2}{5}', color: '#8fd694' },
  { id: 'hollow-sphere', name: 'Hollow sphere', k: 2 / 3, kTex: '\\tfrac{2}{3}', color: '#b79cff' },
  { id: 'solid-cylinder', name: 'Solid cylinder', k: 1 / 2, kTex: '\\tfrac{1}{2}', color: '#78d9f7' },
  { id: 'ring', name: 'Hollow cylinder', k: 1, kTex: '1', color: '#ff9eb5' },
  { id: 'block', name: 'Sliding block (no friction)', k: 0, kTex: '0', color: '#ffd76a' },
] as const satisfies readonly Shape[];

export type Winner = 'a' | 'b' | 'tie';
export type Racer = { readonly shape: Shape; readonly mass: number; readonly radius: number };
export type RollRun = { t: number; phase: 'ready' | 'run' | 'done' };

export const newRun = (): RollRun => ({ t: 0, phase: 'ready' });

export const rampLength = (height: number) => height / Math.sin(RAMP_ANGLE);

export const accelerationOf = (shape: Shape) => (G0 * Math.sin(RAMP_ANGLE)) / (1 + shape.k);

/** From mgh = 1/2 m v^2 (1 + k): the mass and the radius cancel. */
export const bottomSpeed = (shape: Shape, height: number) => Math.sqrt((2 * G0 * height) / (1 + shape.k));

export const finishTime = (shape: Shape, height: number) => Math.sqrt((2 * rampLength(height)) / accelerationOf(shape));

/** Fraction of the ramp covered after `seconds`. */
export const progressAt = (shape: Shape, height: number, seconds: number) => Math.min(1, (0.5 * accelerationOf(shape) * seconds * seconds) / rampLength(height));

export const winnerOf = (a: Shape, b: Shape, height: number): Winner => {
  const gap = finishTime(a, height) - finishTime(b, height);
  if (Math.abs(gap) < TIE_TOLERANCE) return 'tie';

  return gap < 0 ? 'a' : 'b';
};

export const advance = (run: RollRun, a: Shape, b: Shape, height: number, seconds: number) => {
  if (run.phase !== 'run') return;

  run.t += seconds * TIME_SCALE;
  if (run.t >= Math.max(finishTime(a, height), finishTime(b, height))) run.phase = 'done';
};

const speedStep = (name: string, racer: Racer, height: number): WorkingStep => {
  const { shape, mass, radius } = racer;
  const inertia = shape.k * mass * radius * radius;
  const speed = bottomSpeed(shape, height);

  return {
    title: `${name}: ${shape.name.toLowerCase()}`,
    text: `$I = ${shape.kTex}mr^{2} = ${texNumber(inertia)}\\,\\mathrm{kg\\,m^{2}}$. $v = \\sqrt{\\dfrac{2gh}{1 + ${shape.kTex}}} = \\sqrt{\\dfrac{2 \\times ${texNumber(G0)} \\times ${texNumber(height)}}{${texNumber(1 + shape.k)}}} = ${texNumber(speed)}\\,\\mathrm{m\\,s^{-1}}$, so $\\omega = v/r = ${texNumber(speed / radius)}\\,\\mathrm{rad\\,s^{-1}}$.`,
  };
};

/** Exam working for the two racers released from rest at the top of the ramp. */
export const rollWorking = (a: Racer, b: Racer, height: number): WorkingStep[] => {
  const speedA = bottomSpeed(a.shape, height);
  const speedB = bottomSpeed(b.shape, height);
  const winner = winnerOf(a.shape, b.shape, height);
  const verdict =
    winner === 'tie'
      ? 'Same $k$, so the same $v$ and the same time: they tie, whatever the mass and the radius.'
      : `The ${winner === 'a' ? a.shape.name.toLowerCase() : b.shape.name.toLowerCase()} has the smaller $k$, so more of the energy is linear: $v$ is $${texNumber(Math.max(speedA, speedB))}\\,\\mathrm{m\\,s^{-1}}$ against $${texNumber(Math.min(speedA, speedB))}\\,\\mathrm{m\\,s^{-1}}$ and it wins.`;

  return [
    { title: 'Energy', text: `$mgh = \\tfrac{1}{2}mv^{2} + \\tfrac{1}{2}I\\omega^{2}$ with $h = ${texNumber(height)}\\,\\mathrm{m}$.` },
    { title: 'Rolling without slipping', text: '$v = r\\omega$ and $I = kmr^{2}$, so $\\tfrac{1}{2}I\\omega^{2} = \\tfrac{1}{2}kmv^{2}$. Then $mgh = \\tfrac{1}{2}mv^{2}(1 + k)$: $m$ and $r$ cancel and $v = \\sqrt{\\dfrac{2gh}{1 + k}}$. For a solid sphere $v = \\sqrt{\\dfrac{10gh}{7}}$.' },
    speedStep('Racer A', a, height),
    speedStep('Racer B', b, height),
    { title: 'Compare', text: `${verdict} Times: A $${texNumber(finishTime(a.shape, height))}\\,\\mathrm{s}$, B $${texNumber(finishTime(b.shape, height))}\\,\\mathrm{s}$.` },
    { title: 'Exam words', text: 'Both start with the same $E_p$. A larger $I$ means more of that energy goes into rotational $E_k$, so less is left for linear $E_k$. Less linear $E_k$ gives a smaller $v$ and a smaller acceleration, so it is slower.' },
  ];
};
