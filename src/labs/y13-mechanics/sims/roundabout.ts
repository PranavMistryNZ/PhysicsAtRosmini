export const START_RADIUS = 1.5;
const START_X = -5;
const APPROACH_RATE = 3;

export type RoundaboutParams = { readonly m: number; readonly v: number; readonly I: number; readonly w0: number };
export type RoundaboutRun = {
  phase: 'ready' | 'run' | 'on';
  th: number;
  w: number;
  x: number;
  /** Where the child stands now, and where the slider asks the child to stand. */
  rr: number;
  wantedRadius: number;
  L: number;
  E0: number;
  E1: number;
  childAngle: number;
};

export const newRun = (): RoundaboutRun => ({ phase: 'ready', th: 0, w: 0, x: START_X, rr: START_RADIUS, wantedRadius: START_RADIUS, L: 0, E0: 0, E1: 0, childAngle: 0 });

export const kineticBefore = (p: RoundaboutParams) => 0.5 * p.m * p.v * p.v + 0.5 * p.I * p.w0 * p.w0;
export const momentumBefore = (p: RoundaboutParams) => p.m * p.v * START_RADIUS + p.I * p.w0;

export const advance = (run: RoundaboutRun, p: RoundaboutParams, seconds: number) => {
  if (run.phase === 'on') {
    run.rr += (run.wantedRadius - run.rr) * Math.min(1, seconds * APPROACH_RATE);
    run.w = run.L / (p.I + p.m * run.rr * run.rr);
    run.th += run.w * seconds;

    return;
  }

  run.w = p.w0;
  run.th += run.w * seconds;
  if (run.phase !== 'run') return;

  run.x += p.v * seconds;
  if (run.x < 0) return;

  const total = p.I + p.m * START_RADIUS * START_RADIUS;
  const w1 = momentumBefore(p) / total;
  Object.assign(run, { x: 0, L: momentumBefore(p), E0: kineticBefore(p), E1: 0.5 * total * w1 * w1, w: w1, childAngle: -Math.PI / 2 - run.th, phase: 'on' });
};
