import { G0 } from './mechCommon';

const TIME_SCALE = 0.7;

/** `k` is the rotational inertia as a fraction of mr squared. */
export const RACERS = [
  { name: 'Hoop', k: 1, color: '#ff9eb5' },
  { name: 'Disc', k: 0.5, color: '#78d9f7' },
  { name: 'Sphere', k: 0.4, color: '#8fd694' },
  { name: 'Sliding block (no friction)', k: 0, color: '#ffd76a' },
] as const;

export type RollParams = { readonly theta: number; readonly length: number };
export type RollRun = { t: number; running: boolean; finished: number[] };

export const newRun = (): RollRun => ({ t: 0, running: false, finished: [] });

export const accelerationOf = (p: RollParams, k: number) => (G0 * Math.sin(p.theta)) / (1 + k);
export const finishTime = (p: RollParams, k: number) => Math.sqrt((2 * p.length) / accelerationOf(p, k));
export const finalSpeed = (p: RollParams, k: number) => Math.sqrt((2 * G0 * p.length * Math.sin(p.theta)) / (1 + k));

export const advance = (run: RollRun, p: RollParams, seconds: number) => {
  if (!run.running) return;

  run.t += seconds * TIME_SCALE;
  RACERS.forEach((racer, i) => {
    if (run.t >= finishTime(p, racer.k) && !run.finished.includes(i)) run.finished.push(i);
  });
  if (run.finished.length === RACERS.length) run.running = false;
};
