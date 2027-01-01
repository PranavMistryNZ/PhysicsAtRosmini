import { aimOrbit, easeOrbit, type Orbit } from '../../../simulation/orbitScene';
import { TAU } from './mechCommon';

export const WINDOW_SECONDS = 4;
export const SECONDS_LENGTH = 1.4;
const SLOW_SCALE = 0.25;

export type StartKind = 'sin' | 'cos';
export type PhasorParams = { readonly m: number; readonly k: number; readonly A: number; readonly start: StartKind };
export type PhasorRun = Orbit & { t: number; playing: boolean; slow: boolean; view: ViewName | 'free' };

export const VIEWS = { circle: { yaw: 0, pitch: 0 }, side: { yaw: Math.PI / 2, pitch: 0 }, '3d': { yaw: 0.85, pitch: 0.36 }, top: { yaw: Math.PI / 2, pitch: Math.PI / 2 } } as const;
export type ViewName = keyof typeof VIEWS;

export const newRun = (): PhasorRun => ({ t: 0, playing: true, slow: false, yaw: VIEWS['3d'].yaw, pitch: VIEWS['3d'].pitch, goalYaw: undefined, goalPitch: undefined, view: '3d' });

export const omegaOf = (p: PhasorParams) => Math.sqrt(p.k / p.m);
export const phaseAtZero = (p: PhasorParams) => (p.start === 'cos' ? Math.PI / 2 : 0);
export const wrap = (value: number, period: number) => ((value % period) + period) % period;

export const readingsAt = (p: PhasorParams, t: number) => {
  const om = omegaOf(p);
  const th = om * t + phaseAtZero(p);

  return { th, x: p.A * Math.sin(th), v: p.A * om * Math.cos(th), a: -p.A * om * om * Math.sin(th) };
};

export const setView = (run: PhasorRun, view: ViewName) => {
  aimOrbit(run, VIEWS[view]);
  run.view = view;
};

export const advance = (run: PhasorRun, seconds: number) => {
  easeOrbit(run);
  if (run.playing) run.t += seconds * (run.slow ? SLOW_SCALE : 1);
  if (run.t >= WINDOW_SECONDS) run.t = 0;
};

/** The time that puts the displacement phasor at `angle` radians, within the current turn. */
export const timeForAngle = (p: PhasorParams, run: PhasorRun, angle: number) => {
  const om = omegaOf(p);
  const T = TAU / om;
  const turnStart = Math.floor(run.t / T) * T;
  let t = turnStart + wrap(angle - phaseAtZero(p), TAU) / om;
  if (t >= WINDOW_SECONDS) t -= T;

  return Math.max(0, t);
};

export const spiralPoints = (p: PhasorParams, run: PhasorRun, radius: number, offset: number) => {
  const om = omegaOf(p);
  const T = TAU / om;
  const count = Math.max(2, Math.ceil((run.t / T) * 90));
  const points: [number, number, number][] = [];
  for (let i = 0; i <= count; i++) {
    const u = (i / count) * run.t;
    const a = om * u + phaseAtZero(p) + offset;
    points.push([radius * Math.cos(a), radius * Math.sin(a), u * SECONDS_LENGTH]);
  }

  return points;
};
