import { aimOrbit, easeOrbit, type Orbit, type Vec3 } from '../../../simulation/orbitScene';

const TAU = 2 * Math.PI;
const TURNS_SHOWN = 2;
export const THETA_MAX = TURNS_SHOWN * TAU;
/** Scene length along the theta axis for each radian of turn. */
export const LENGTH_PER_RADIAN = 0.22;
const RADIANS_PER_SECOND = 1.2;
const SLOW_SCALE = 0.25;
const SAMPLES_PER_TURN = 90;

/** Camera presets. End on shows the complex plane; side on shows Im against theta; from above shows Re against theta. */
export const EULER_VIEWS = {
  plane: { yaw: 0, pitch: 0 },
  im: { yaw: Math.PI / 2, pitch: 0 },
  re: { yaw: Math.PI / 2, pitch: Math.PI / 2 },
  '3d': { yaw: 0.85, pitch: 0.36 },
} as const;
export type EulerView = keyof typeof EULER_VIEWS;

export type EulerRun = Orbit & { theta: number; playing: boolean; slow: boolean; view: EulerView | 'free' };

export const newEulerRun = (): EulerRun => ({ ...EULER_VIEWS['3d'], goalYaw: undefined, goalPitch: undefined, theta: 0, playing: true, slow: false, view: '3d' });

export const chooseEulerView = (run: EulerRun, view: EulerView) => {
  aimOrbit(run, EULER_VIEWS[view]);
  run.view = view;
};

/** Turns theta on, starting again from zero after the last turn shown. */
export const advanceEuler = (run: EulerRun, seconds: number) => {
  easeOrbit(run);
  if (run.playing) run.theta += seconds * RADIANS_PER_SECOND * (run.slow ? SLOW_SCALE : 1);
  if (run.theta >= THETA_MAX) run.theta = 0;
};

/** The point e^(i(theta + phase)) in the scene: Re across, Im up, theta along the axis. */
export const eulerPoint = (theta: number, phase: number): Vec3 => [Math.cos(theta + phase), Math.sin(theta + phase), theta * LENGTH_PER_RADIAN];

/** The spiral e^(i(u + phase)) traces as u runs from zero to theta. */
export const eulerSpiral = (theta: number, phase: number): Vec3[] => {
  const count = Math.max(2, Math.ceil((theta / TAU) * SAMPLES_PER_TURN));

  return Array.from({ length: count + 1 }, (_, i) => eulerPoint((i / count) * theta, phase));
};

/** Theta as a multiple of pi, for example '1.50π'. */
export const piMultiple = (theta: number) => `${(theta / Math.PI).toFixed(2)}π`;
