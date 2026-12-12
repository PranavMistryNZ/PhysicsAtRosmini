import katex from 'katex';
import { describe, expect, it } from 'vitest';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { rollWorking, SHAPES, type Racer } from './roll';
import { turntableWorking, type TurntableParams } from './spin';
import { initialStation, stationWorking, withRadius } from './station';
import { toMetres, torqueWorking } from './torque';

const MATHS = /\$([^$]+)\$/g;
const TURNTABLE: TurntableParams = { rpm: 45, spinUpSeconds: 3, needleForce: 0.4, massKg: 0.3, needleRadius: undefined, massRadius: undefined };
const [sphere, hollow, cylinder, ring, block] = SHAPES;
const racer = (shape: Racer['shape']): Racer => ({ shape, mass: 1, radius: 0.1 });

const WORKINGS: ReadonlyArray<readonly [string, WorkingStep[]]> = [
  ['torque, no friction', torqueWorking(toMetres({ m: 0.5, r: 4, d: 20, friction: false }))],
  ['torque with friction', torqueWorking(toMetres({ m: 0.5, r: 4, d: 20, friction: true }))],
  ['torque that cannot beat friction', torqueWorking(toMetres({ m: 0.1, r: 2, d: 20, friction: true }))],
  ['turntable, bare disc', turntableWorking(TURNTABLE)],
  ['turntable with needle and mass', turntableWorking({ ...TURNTABLE, needleRadius: 0.12, massRadius: 0.12 })],
  ['space station, full size', stationWorking(initialStation())],
  ['space station, halved and walking', stationWorking({ ...withRadius(initialStation(), 25), isWalkingAgainstSpin: true })],
  ['space station, astronaut at the hub', stationWorking({ ...initialStation(), astronaut: 0 })],
  ['rolling race, sphere against ring', rollWorking(racer(sphere), racer(ring), 1)],
  ['rolling race, tie', rollWorking(racer(cylinder), { ...racer(cylinder), mass: 3 }, 1)],
  ['rolling race, block against hollow sphere', rollWorking(racer(block), racer(hollow), 1.5)],
];

describe('rotational exam working', () => {
  it.each(WORKINGS)('writes maths KaTeX can typeset: %s', (_name, steps) => {
    const maths = steps.flatMap(({ text }) => [...text.matchAll(MATHS)].map((match) => match[1] ?? ''));

    expect(maths.length).toBeGreaterThan(0);
    maths.forEach((tex) => expect(() => katex.renderToString(tex, { throwOnError: true })).not.toThrow());
  });
});
