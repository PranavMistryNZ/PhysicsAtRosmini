import { TAU } from './mechCommon';

export const BODY_INERTIA = 1;
export const HELD_MASS = 2;
export const ARMS_OUT = 0.8;
export const ARMS_IN = 0.15;
const PULL_SPEED = 0.5;
const FRICTION_TORQUE = 0.25;
const ARRIVED = 1e-3;

export type SpinRun = { th: number; L: number; d: number; target: number | undefined };

export const inertiaAt = (d: number) => BODY_INERTIA + 2 * HELD_MASS * d * d;

/** Angular momentum for a start of `revPerSecond` with the arms out. */
export const startingMomentum = (revPerSecond: number) => inertiaAt(ARMS_OUT) * revPerSecond * TAU;

export const newRun = (revPerSecond: number): SpinRun => ({ th: 0, L: startingMomentum(revPerSecond), d: ARMS_OUT, target: undefined });

export const advance = (run: SpinRun, seconds: number, friction: boolean) => {
  if (run.target !== undefined) {
    run.d += Math.sign(run.target - run.d) * Math.min(Math.abs(run.target - run.d), PULL_SPEED * seconds);
    if (Math.abs(run.d - run.target) < ARRIVED) run.target = undefined;
  }
  if (friction) run.L = Math.max(0, run.L - FRICTION_TORQUE * seconds);
  run.th += (run.L / inertiaAt(run.d)) * seconds;
};
