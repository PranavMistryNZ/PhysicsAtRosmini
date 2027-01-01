import katex from 'katex';
import { describe, expect, it } from 'vitest';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { dampingWorking, KINDS } from './damping';
import { newPendulumRun, pendulumWorking, type PendulumSetup } from './pendulum';
import { periodWorking } from './period';
import { resonanceWorking } from './resonance';
import { springLabWorking, type SpringSetup } from './shmSpring';
import { springsWorking } from './springs';
import { HARBOURS, tideWorking } from './tide';

const MATHS = /\$([^$]+)\$/g;
const SPRING: SpringSetup = { k1: 20, arrangement: 'single', blockMass: 0.5, vertical: false, start: 'drag', release: 0.1, bulletMass: 0.02, bulletSpeed: 15 };
const PENDULUM: PendulumSetup = { length: 1, world: 'earth', release: 0.2, damping: 0 };
const SPRINGS = { k: 20, m: 0.5, A: 0.05 };
const READINGS = [
  { x: 0.2, T: 0.63 },
  { x: 0.5, T: 0.99 },
  { x: 0.8, T: 1.26 },
];

const runAt = (seconds: number) => ({ ...newPendulumRun(), held: false, t: seconds, distance: seconds });

const WORKINGS: ReadonlyArray<readonly [string, WorkingStep[]]> = [
  ['spring lab, drag, single', springLabWorking(SPRING, 0.7)],
  ['spring lab, drag, parallel', springLabWorking({ ...SPRING, arrangement: 'parallel' }, 0.7)],
  ['spring lab, drag, series', springLabWorking({ ...SPRING, arrangement: 'series' }, 0.7)],
  ['spring lab, bullet', springLabWorking({ ...SPRING, start: 'bullet', blockMass: 0.48 }, 0.7)],
  ['spring lab, bullet, parallel', springLabWorking({ ...SPRING, start: 'bullet', arrangement: 'parallel', blockMass: 0.48 }, 0.4)],
  ['spring lab, vertical', springLabWorking({ ...SPRING, vertical: true }, 0.7)],
  ['spring lab, vertical bullet', springLabWorking({ ...SPRING, vertical: true, start: 'bullet' }, 0.7)],
  ['pendulum, undamped', pendulumWorking(PENDULUM, runAt(3))],
  ['pendulum, damped', pendulumWorking({ ...PENDULUM, damping: 0.6 }, runAt(3))],
  ['pendulum, Moon', pendulumWorking({ ...PENDULUM, world: 'moon' }, runAt(3))],
  ['pendulum, Mars, negative release', pendulumWorking({ ...PENDULUM, world: 'mars', release: -0.15 }, runAt(3))],
  ...HARBOURS.map((harbour): readonly [string, WorkingStep[]] => [`tide, ${harbour.name}`, tideWorking({ harbour, rise: 1.1 })]),
  ['springs, one', springsWorking(SPRINGS, 0)],
  ['springs, parallel', springsWorking(SPRINGS, 1)],
  ['springs, series', springsWorking(SPRINGS, 2)],
  ...KINDS.map((kind): readonly [string, WorkingStep[]] => [`damping, ${kind}`, dampingWorking(kind, 1, 0.1, 1.3)]),
  ['period graph, spring', periodWorking(READINGS, 'spring')],
  ['period graph, pendulum', periodWorking(READINGS, 'pend')],
  ['resonance, off resonance', resonanceWorking({ f0: 1, f: 2, damping: 0.3 })],
  ['resonance, at resonance', resonanceWorking({ f0: 1, f: 1, damping: 0.3 })],
];

describe('oscillation exam working', () => {
  it.each(WORKINGS)('writes maths KaTeX can typeset: %s', (_name, steps) => {
    const maths = steps.flatMap(({ text }) => [...text.matchAll(MATHS)].map((match) => match[1] ?? ''));

    expect(steps.length).toBeGreaterThanOrEqual(4);
    expect(steps.length).toBeLessThanOrEqual(7);
    expect(maths.length).toBeGreaterThan(0);
    maths.forEach((tex) => expect(() => katex.renderToString(tex, { throwOnError: true })).not.toThrow());
  });
});
