import { fmt } from '../../../simulation/format';
import { GRAVITY } from './signed';

export const RAMP_ANGLE = (35 * Math.PI) / 180;
export const FLAT_LENGTH = 1.2;
export const RAMP_LENGTH = 40;
export const GRAPH_SECONDS = 14;
const SUBSTEPS = 40;
const ROUGH_FRICTION = 0.12;
const STILL = 1e-9;

export type LauncherSettings = { readonly k: number; readonly x: number; readonly m: number; readonly isRough: boolean };
export type EnergySample = readonly [time: number, spring: number, kinetic: number, gravity: number, heat: number];
export type Launch = {
  /** Distance along the floor then the ramp, negative while the spring is compressed. */
  s: number;
  v: number;
  heat: number;
  t: number;
  maxHeight: number;
  isRunning: boolean;
  history: EnergySample[];
};

export const newLaunch = (x: number): Launch => ({ s: -x, v: 0, heat: 0, t: 0, maxHeight: 0, isRunning: false, history: [] });

export const heightAt = (s: number) => (s <= FLAT_LENGTH ? 0 : (s - FLAT_LENGTH) * Math.sin(RAMP_ANGLE));

export const storedEnergy = ({ k, x }: LauncherSettings) => 0.5 * k * x * x;

export const predictedHeight = (settings: LauncherSettings) => storedEnergy(settings) / (settings.m * GRAVITY);

export const launchSpeed = (settings: LauncherSettings) => Math.sqrt((2 * storedEnergy(settings)) / settings.m);

export const energiesAt = (launch: Launch, { k, m }: LauncherSettings) => {
  const compression = launch.s < 0 ? -launch.s : 0;

  return { spring: 0.5 * k * compression * compression, kinetic: 0.5 * m * launch.v * launch.v, gravity: m * GRAVITY * heightAt(launch.s), heat: launch.heat };
};

/** Steps the ball and records an energy sample. Changes the launch in place. */
export const advanceLaunch = (launch: Launch, settings: LauncherSettings, dt: number) => {
  const { k, m } = settings;
  const mu = settings.isRough ? ROUGH_FRICTION : 0;
  const h = dt / SUBSTEPS;
  for (let i = 0; i < SUBSTEPS; i++) {
    const isOnRamp = launch.s > FLAT_LENGTH;
    const direction = launch.v > STILL ? 1 : launch.v < -STILL ? -1 : 0;
    const drag = mu * GRAVITY * (isOnRamp ? Math.cos(RAMP_ANGLE) : 1);
    let a = 0;
    if (launch.s < 0) a += (k * -launch.s) / m;
    if (isOnRamp) a -= GRAVITY * Math.sin(RAMP_ANGLE);
    if (direction !== 0) {
      a -= direction * drag;
      launch.v += a * h;
      if (Math.sign(launch.v) !== direction && Math.abs(launch.v) < drag * h * 2) launch.v = 0;
    } else if (Math.abs(a) > drag) {
      launch.v += (a - Math.sign(a) * drag) * h;
    }
    const ds = launch.v * h;
    launch.s += ds;
    launch.heat += m * drag * Math.abs(ds);
    launch.maxHeight = Math.max(launch.maxHeight, heightAt(launch.s));
    if (launch.s > FLAT_LENGTH + RAMP_LENGTH) {
      launch.s = FLAT_LENGTH + RAMP_LENGTH;
      launch.v = 0;
    }
  }
  launch.t += dt;
  const e = energiesAt(launch, settings);
  launch.history.push([launch.t, e.spring, e.kinetic, e.gravity, e.heat]);
  if (launch.t >= GRAPH_SECONDS) launch.isRunning = false;
};

export const launcherNote = (settings: LauncherSettings) => {
  const energy = fmt(storedEnergy(settings), 3);
  const base = `Stored energy $E_{p} = \\tfrac{1}{2}kx^{2} = \\tfrac{1}{2}\\times ${settings.k}\\times ${settings.x.toFixed(2)}^{2} = ${energy}\\,\\mathrm{J}$. With no friction, all of it becomes kinetic energy $\\tfrac{1}{2}mv^{2}$, so $v = ${fmt(launchSpeed(settings), 3)}\\,\\mathrm{m\\,s^{-1}}$, and then gravitational energy $mgh$: $h = \\frac{E_{p}}{mg} = ${fmt(predictedHeight(settings), 3)}\\,\\mathrm{m}$.`;

  return base + (settings.isRough ? ' With friction, some energy is transformed into heat on the way, so the ball does not rise as high.' : ' The total of the four bars never changes: that is conservation of energy.');
};

export const launcherHud = (launch: Launch) => (launch.isRunning ? `RUNNING · t = ${launch.t.toFixed(1)} s` : launch.t > 0 ? 'FINISHED' : 'COMPRESSED · READY');
