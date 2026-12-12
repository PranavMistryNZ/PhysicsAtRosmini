import katex from 'katex';
import { describe, expect, it } from 'vitest';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { centreOfMassWorking } from './centreOfMass';
import { advance, collisionWorking, newRun, type CollisionParams, type CollisionRun } from './collision';
import { DEFAULT_CHANGE, DEFAULT_COLLISION, momentumWorking } from './momentumVector';

const MATHS = /\$([^$]+)\$/g;
const COLLIDE: CollisionParams = { mode: 'collide', m1: 1, m2: 2, v: 3, b: 0.3, e: 1, K: 20 };
const EXPLODE: CollisionParams = { ...COLLIDE, mode: 'explode' };
const FRAME_SECONDS = 0.05;
const MAX_FRAMES = 2000;

const finished = (p: CollisionParams): CollisionRun => {
  const run = newRun(p);
  run.phase = 'run';
  for (let frame = 0; frame < MAX_FRAMES && run.phase === 'run'; frame++) advance(run, p, FRAME_SECONDS);

  return run;
};

const WORKINGS: ReadonlyArray<readonly [string, WorkingStep[]]> = [
  ['change in momentum', momentumWorking(DEFAULT_CHANGE, 400)],
  ['2D collision', momentumWorking(DEFAULT_COLLISION, 400)],
  ['collision before the run', collisionWorking(newRun(COLLIDE), COLLIDE)],
  ['elastic collision after the run', collisionWorking(finished(COLLIDE), COLLIDE)],
  ['inelastic collision after the run', collisionWorking(finished({ ...COLLIDE, e: 0.4 }), { ...COLLIDE, e: 0.4 })],
  ['explosion before the run', collisionWorking(newRun(EXPLODE), EXPLODE)],
  ['explosion after the run', collisionWorking(finished(EXPLODE), EXPLODE)],
  ['centre of mass, no mass', centreOfMassWorking([0, 0, 0], [[0, 0], [0, 0], [0, 0]])],
  ['centre of mass, one mass', centreOfMassWorking([2, 0, 0], [[1, 1], [0, 0], [0, 0]])],
  ['centre of mass, two masses', centreOfMassWorking([2, 4, 0], [[2, 2], [7, 2], [0, 0]])],
  ['centre of mass, three masses', centreOfMassWorking([2, 4, 1], [[2, 2], [7, 2], [5, 5]])],
];

describe('translational exam working', () => {
  it.each(WORKINGS)('writes maths KaTeX can typeset: %s', (_name, steps) => {
    const maths = steps.flatMap(({ text }) => [...text.matchAll(MATHS)].map((match) => match[1] ?? ''));

    expect(maths.length).toBeGreaterThan(0);
    maths.forEach((tex) => expect(() => katex.renderToString(tex, { throwOnError: true })).not.toThrow());
  });
});
