import { G0 } from './mechCommon';

export const ARC_ANGLE = (22 * Math.PI) / 180;
const TIME_SCALE = 0.6;
const NOT_STARTED = -1e9;

export type RiseParams = { readonly dip: boolean; readonly v: number; readonly r: number; readonly m: number };
export type RiseRun = { s: number; air: boolean; t: number; ax: number; ay: number };
export type RoadPoint = { readonly x: number; readonly y: number; readonly ang: number };

export const newRun = (): RiseRun => ({ s: NOT_STARTED, air: false, t: 0, ax: 0, ay: 0 });

const flatLength = (p: RiseParams) => 0.9 * p.r * Math.sin(ARC_ANGLE);

/** Path distance from the middle of the arc to either end of the road. */
export const roadEnd = (p: RiseParams) => p.r * ARC_ANGLE + flatLength(p);

/** Road position for path distance s (0 at the middle of the arc); y up, relative to the top of the rise. */
export const roadAt = (p: RiseParams, s: number): RoadPoint => {
  const arc = p.r * ARC_ANGLE;
  if (Math.abs(s) <= arc) {
    const f = s / p.r;

    return { x: p.r * Math.sin(f), y: -(p.r - p.r * Math.cos(f)), ang: -f };
  }

  const side = Math.sign(s);
  const ds = Math.abs(s) - arc;

  return { x: side * (p.r * Math.sin(ARC_ANGLE) + ds * Math.cos(ARC_ANGLE)), y: -(p.r - p.r * Math.cos(ARC_ANGLE)) - ds * Math.sin(ARC_ANGLE), ang: -side * ARC_ANGLE };
};

const roadHeight = (p: RiseParams, x: number) => {
  const xa = p.r * Math.sin(ARC_ANGLE);

  return Math.abs(x) <= xa ? -(p.r - Math.sqrt(p.r * p.r - x * x)) : -(p.r - p.r * Math.cos(ARC_ANGLE)) - (Math.abs(x) - xa) * Math.tan(ARC_ANGLE);
};

const pathOfX = (p: RiseParams, x: number) => {
  const xa = p.r * Math.sin(ARC_ANGLE);

  return Math.abs(x) <= xa ? p.r * Math.asin(x / p.r) : Math.sign(x) * (p.r * ARC_ANGLE + (Math.abs(x) - xa) / Math.cos(ARC_ANGLE));
};

/** Support force at the middle of the arc: weight less (rise) or plus (dip) the centripetal term. */
export const middleForce = (p: RiseParams) => p.m * (G0 + (p.dip ? 1 : -1) * ((p.v * p.v) / p.r));

export const leavesRoad = (p: RiseParams) => !p.dip && p.v * p.v >= G0 * p.r;

export const advance = (run: RiseRun, p: RiseParams, seconds: number) => {
  const dt = seconds * TIME_SCALE;
  const end = roadEnd(p);
  if (run.s < -end || run.s > end) {
    run.s = -end;
    run.air = false;
  }
  if (run.air) {
    run.t += dt;
    run.ax = p.v * run.t;
    run.ay = -0.5 * G0 * run.t * run.t;
    if (run.ay <= roadHeight(p, run.ax)) {
      run.air = false;
      run.s = pathOfX(p, run.ax);
    }

    return;
  }

  const before = run.s;
  run.s += p.v * dt;
  if (leavesRoad(p) && before < 0 && run.s >= 0) {
    run.air = true;
    run.t = run.s / p.v;
    run.ax = p.v * run.t;
    run.ay = -0.5 * G0 * run.t * run.t;
  }
};
