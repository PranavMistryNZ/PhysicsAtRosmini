import { G0, TAU } from './mechCommon';

const TIME_SCALE = 0.6;
const SLOWEST_SPEED = 0.6;
const WAIT_BEFORE_RESTART = 0.8;

export type LoopParams = { readonly vb: number; readonly r: number; readonly m: number };
export type FreeFlight = { x: number; y: number; vx: number; vy: number; t: number };
export type LoopRun = { phi: number; dir: 1 | -1; playing: boolean; stopAt: number | undefined; free: FreeFlight | undefined; wait: number };

export const newRun = (): LoopRun => ({ phi: 0, dir: 1, playing: true, stopAt: undefined, free: undefined, wait: 0 });

/** Speed squared at angle phi from the bottom, from energy conservation. */
export const speedSquared = (p: LoopParams, phi: number) => p.vb * p.vb - 2 * G0 * p.r * (1 - Math.cos(phi));

/** Support force from the track. */
export const supportForce = (p: LoopParams, phi: number) => (p.m * speedSquared(p, phi)) / p.r + p.m * G0 * Math.cos(phi);

export const minimumBottomSpeed = (r: number) => Math.sqrt(5 * G0 * r);

export const advance = (run: LoopRun, p: LoopParams, seconds: number) => {
  if (!run.playing) return;

  const dt = seconds * TIME_SCALE;
  const free = run.free;
  if (free) {
    free.t += dt;
    free.vy -= G0 * dt;
    free.x += free.vx * dt;
    free.y += free.vy * dt;
    if (free.y < -p.r || (Math.hypot(free.x, free.y) > p.r * 1.02 && free.t > 0.2)) {
      run.wait += dt;
      if (run.wait > WAIT_BEFORE_RESTART) Object.assign(run, { free: undefined, phi: 0, dir: 1, wait: 0 });
    }

    return;
  }

  const speed = Math.sqrt(Math.max(speedSquared(p, run.phi), 0));
  const previous = run.phi;
  run.phi += (run.dir * Math.max(speed, SLOWEST_SPEED) * dt) / p.r;
  if (run.stopAt !== undefined && run.dir > 0) {
    const target = run.stopAt === 0 ? TAU : Math.PI;
    if (previous < target && run.phi >= target) {
      Object.assign(run, { phi: run.stopAt, playing: false, stopAt: undefined });

      return;
    }
  }
  if (speedSquared(p, run.phi) <= 0) {
    run.dir = run.dir === 1 ? -1 : 1;
    run.phi = previous;
  }
  if (supportForce(p, run.phi) < 0 && run.dir > 0) {
    const vs = Math.sqrt(Math.max(speedSquared(p, run.phi), 0));
    run.free = { x: p.r * Math.sin(run.phi), y: -p.r * Math.cos(run.phi), vx: vs * Math.cos(run.phi), vy: vs * Math.sin(run.phi), t: 0 };
  }
  if (run.phi > TAU) run.phi -= TAU;
  if (run.phi < 0) {
    run.phi = -run.phi;
    run.dir = 1;
  }
};
