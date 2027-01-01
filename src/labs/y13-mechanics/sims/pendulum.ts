import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { texNumber } from '../../../simulation/texNumber';
import { TAU } from './mechCommon';
import { G0 } from './mechCommon';

export const WORLDS = { earth: { label: 'Earth', g: G0 }, moon: { label: 'Moon', g: 1.62 }, mars: { label: 'Mars', g: 3.71 } } as const;
export type World = keyof typeof WORLDS;

export const BOB_MASS = 0.2;
export const MAX_ANGLE = 0.35;
const DAMPING_RATE = 0.4;
const SUBSTEPS = 8;
export const HISTORY_PERIODS = 3;

export type PendulumSetup = {
  readonly length: number;
  readonly world: World;
  /** Release angle, rad, signed. */
  readonly release: number;
  /** Damping slider from 0 to 1. */
  readonly damping: number;
};

export type PendulumRun = {
  held: boolean;
  t: number;
  /** Time of the latest upward crossing of equilibrium. */
  lastCrossing: number | undefined;
  /** Period measured from two successive upward crossings. */
  measuredPeriod: number | undefined;
  /** Distance the bob has travelled along its arc, m. */
  distance: number;
  hist: [t: number, x: number][];
};

export const newPendulumRun = (): PendulumRun => ({ held: true, t: 0, lastCrossing: undefined, measuredPeriod: undefined, distance: 0, hist: [] });

export const omegaOf = ({ length, world }: PendulumSetup) => Math.sqrt(WORLDS[world].g / length);
export const periodOf = (setup: PendulumSetup) => TAU / omegaOf(setup);
export const decayRate = (setup: PendulumSetup) => setup.damping * DAMPING_RATE * omegaOf(setup);

/** Angle in rad: a cosine from the release angle whose envelope falls when damped. The period does not change. */
export const angleAt = (setup: PendulumSetup, t: number) => setup.release * Math.exp(-decayRate(setup) * t) * Math.cos(omegaOf(setup) * t);

const angularSpeedAt = (setup: PendulumSetup, t: number) => {
  const w = omegaOf(setup);
  const gamma = decayRate(setup);

  return setup.release * Math.exp(-gamma * t) * (-gamma * Math.cos(w * t) - w * Math.sin(w * t));
};

export type PendulumEnergy = { readonly potential: number; readonly kinetic: number };

export const energyAt = (setup: PendulumSetup, t: number): PendulumEnergy => {
  const { length, world } = setup;
  const angle = angleAt(setup, t);
  const speed = length * angularSpeedAt(setup, t);

  return { potential: 0.5 * BOB_MASS * WORLDS[world].g * length * angle * angle, kinetic: 0.5 * BOB_MASS * speed * speed };
};

export const advancePendulum = (run: PendulumRun, setup: PendulumSetup, seconds: number) => {
  if (run.held) return;

  const step = seconds / SUBSTEPS;
  for (let i = 0; i < SUBSTEPS; i++) {
    const before = angleAt(setup, run.t);
    run.t += step;
    const after = angleAt(setup, run.t);
    run.distance += setup.length * Math.abs(after - before);
    if (before < 0 && after >= 0) {
      const crossing = run.t - step * (after / (after - before));
      if (run.lastCrossing !== undefined) run.measuredPeriod = crossing - run.lastCrossing;
      run.lastCrossing = crossing;
    }
  }
  run.hist.push([run.t, setup.length * angleAt(setup, run.t)]);
  const oldest = run.t - HISTORY_PERIODS * periodOf(setup);
  while (run.hist[0] && run.hist[0][0] < oldest) run.hist.shift();
};

/** Distance along the path with no damping: whole half swings of 2A, then the part swing from an extreme. */
export const undampedDistance = (amplitude: number, w: number, t: number) => {
  const halfSwings = Math.floor((w * t) / Math.PI);
  const into = w * t - halfSwings * Math.PI;

  return halfSwings * 2 * amplitude + amplitude * (1 - Math.cos(into));
};

/** Time from the release extreme to a displacement y (same side), t = cos^-1(y/A) / omega. */
export const timeToDisplacement = (amplitude: number, y: number, w: number) => Math.acos(y / amplitude) / w;

const f = (value: number) => texNumber(value, 3);

export const pendulumWorking = (setup: PendulumSetup, run: PendulumRun): WorkingStep[] => {
  const { length, world, release } = setup;
  const g = WORLDS[world].g;
  const w = omegaOf(setup);
  const T = periodOf(setup);
  const amplitude = length * Math.abs(release);
  const height = length * (1 - Math.cos(release));
  const energy = BOB_MASS * g * height;
  const half = timeToDisplacement(amplitude, amplitude / 2, w);
  const damped = setup.damping > 0;

  return [
    { title: 'Period', text: `$T = 2\\pi\\sqrt{l/g} = 2\\pi\\sqrt{\\dfrac{${f(length)}}{${f(g)}}} = ${f(T)}\\ \\text{s}$ on ${WORLDS[world].label}. $\\omega = \\dfrac{2\\pi}{T} = ${f(w)}\\ \\text{rad s}^{-1}$. The mass of the bob and the size of the swing do not appear.` },
    { title: 'Amplitude', text: `The bob is released ${f((Math.abs(release) * 180) / Math.PI)}$^{\\circ}$ out, so the arc displacement is $A = l\\theta = ${f(length)} \\times ${f(Math.abs(release))} = ${f(amplitude)}\\ \\text{m}$. From a graph, $A = \\dfrac{\\text{peak-to-peak}}{2} = \\dfrac{${f(2 * amplitude)}}{2}$.` },
    { title: 'Energy', text: `At the extreme the bob is $h = l(1-\\cos\\theta) = ${f(height)}\\ \\text{m}$ above the bottom, so $E_p = mgh = ${f(BOB_MASS)} \\times ${f(g)} \\times ${f(height)} = ${f(energy)}\\ \\text{J}$ and $E_k = 0$. At equilibrium all of it is $E_k$: $v_{\\text{max}} = \\sqrt{2gh} = ${f(Math.sqrt(2 * g * height))}\\ \\text{m s}^{-1}$ (undamped).` },
    { title: 'Time to a displacement', text: `To first reach half the amplitude: $t = \\dfrac{\\cos^{-1}(y/A)}{\\omega} = \\dfrac{\\cos^{-1}(0.5)}{${f(w)}} = \\dfrac{${f(Math.PI / 3)}}{${f(w)}} = ${f(half)}\\ \\text{s}$. Check by angle: $\\dfrac{60}{360} \\times T = ${f(T / 6)}\\ \\text{s}$.` },
    {
      title: 'Total distance',
      text: damped
        ? `With damping the swings shrink, so the distance is less than the undamped ${f(undampedDistance(amplitude, w, run.t))} m after ${f(run.t)} s. The sim has measured **${f(run.distance)} m** so far.`
        : `After $t = ${f(run.t)}\\ \\text{s}$ the bob has made ${f(run.t / T)} swings. Each full swing is $4A = ${f(4 * amplitude)}\\ \\text{m}$, so distance $= ${f(undampedDistance(amplitude, w, run.t))}\\ \\text{m}$.`,
    },
    { title: 'Damping', text: 'Damping removes energy as heat, so the amplitude and the maximum speed fall but $T = 2\\pi\\sqrt{l/g}$ is unchanged: the measured period stays the same.' },
    { title: 'Exam tip', text: 'SHM needs the restoring force proportional to the displacement and opposite to it. For a pendulum that holds only for small angles (under about 15$^{\\circ}$), where $\\sin\\theta \\approx \\theta$ in radians.' },
  ];
};
