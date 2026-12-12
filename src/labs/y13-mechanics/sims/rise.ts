import { texNumber as n } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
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

const supportStep = (p: RiseParams): WorkingStep => {
  const weight = p.m * G0;
  const centripetal = (p.m * p.v * p.v) / p.r;
  if (p.dip) return { title: 'Support force', text: `$N = mg + \\frac{mv^{2}}{r} = ${n(weight)} + ${n(centripetal)} = ${n(weight + centripetal)}\\ \\text{N}$.` };
  if (leavesRoad(p)) return { title: 'Support force', text: `$N = mg - \\frac{mv^{2}}{r} = ${n(weight)} - ${n(centripetal)} = ${n(weight - centripetal)}\\ \\text{N}$. This is not positive, so the road cannot push: **the car leaves the road**, $N = 0$.` };

  return { title: 'Support force', text: `$N = mg - \\frac{mv^{2}}{r} = ${n(weight)} - ${n(centripetal)} = ${n(weight - centripetal)}\\ \\text{N}$, so the car stays on the road.` };
};

const limitStep = (p: RiseParams): WorkingStep => {
  const vMax = Math.sqrt(G0 * p.r);

  if (p.dip) return { title: 'Speed limit', text: 'In a dip the support force is always bigger than the weight, so the car never leaves the road. Faster means heavier: the road pushes harder.' };

  return { title: 'Speed limit', text: `The car just leaves the road when $N = 0$: $mg = \\frac{mv^{2}}{r}$, so $v_{\\text{max}} = \\sqrt{gr} = \\sqrt{${n(G0)} \\times ${n(p.r)}} = ${n(vMax)}\\ \\text{m s}^{-1}$. Your $v = ${n(p.v)}\\ \\text{m s}^{-1}$ is ${p.v >= vMax ? '**faster**, so the car leaves the road.' : 'slower, so it stays on.'}` };
};

/** Exam working for a car over a rise or through a dip, from the road shape, speed, radius and mass. */
export const riseWorking = (p: RiseParams): WorkingStep[] => {
  const weight = p.m * G0;
  const felt = Math.max(0, middleForce(p)) / weight;

  return [
    { title: 'Direction of the net force', text: p.dip ? 'At the bottom of a dip the centre of the circle is **above** the car, so the net force is **upwards**: $N - mg = \\frac{mv^{2}}{r}$.' : 'At the top of a rise the centre of the circle is **below** the car, so the net force is **downwards**: $mg - N = \\frac{mv^{2}}{r}$.' },
    { title: 'Weight and centripetal force', text: `$mg = ${n(p.m)} \\times ${n(G0)} = ${n(weight)}\\ \\text{N}$. $\\frac{mv^{2}}{r} = \\frac{${n(p.m)} \\times ${n(p.v)}^{2}}{${n(p.r)}} = ${n((p.m * p.v * p.v) / p.r)}\\ \\text{N}$.` },
    supportStep(p),
    { title: 'How heavy you feel', text: `$\\frac{N}{mg} = ${n(felt)}$: the passengers feel ${felt > 1 ? 'heavier' : felt > 0 ? 'lighter' : 'weightless'} than normal.` },
    limitStep(p),
    { title: 'Mass cancels', text: 'Every term has $m$, so $\\frac{N}{mg} = 1 \\pm \\frac{v^{2}}{rg}$ does not depend on the mass of the car.' },
  ];
};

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
