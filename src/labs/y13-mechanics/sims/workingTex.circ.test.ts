import katex from 'katex';
import { describe, expect, it } from 'vitest';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { bankWorking, designSpeed } from './bank';
import { coneWorking } from './cone';
import { loopWorking } from './loop';
import { geostationaryHeight, orbitWorking, sliderOf, type OrbitSetup } from './orbit';
import { riseWorking } from './rise';

const MATHS = /\$([^$]+)\$/g;
const MIN_STEPS = 4;
const MAX_STEPS = 7;
const LOOP = { r: 5, m: 400 };
const orbitAt = (height: number, patch: Partial<OrbitSetup> = {}): OrbitSetup => ({ slider: sliderOf(height), mass: 1000, isWithSpin: true, isEquatorial: true, ...patch });
const geo = geostationaryHeight();

const WORKINGS: ReadonlyArray<readonly [string, WorkingStep[]]> = [
  ['loop, gets round', loopWorking({ ...LOOP, h: 15 })],
  ['loop, leaves the track', loopWorking({ ...LOOP, h: 11 })],
  ['loop, cannot reach the top', loopWorking({ ...LOOP, h: 7 })],
  ['loop, rolls back', loopWorking({ ...LOOP, h: 2.5 })],
  ['orbit, too low', orbitWorking(orbitAt(4e5))],
  ['orbit, too high', orbitWorking(orbitAt(4e8))],
  ['orbit, geostationary', orbitWorking(orbitAt(geo))],
  ['orbit, inclined', orbitWorking(orbitAt(geo, { isEquatorial: false }))],
  ['orbit, against the spin', orbitWorking(orbitAt(geo, { isWithSpin: false }))],
  ['bank, design speed', bankWorking({ degrees: 20, v: Math.sqrt(90 * 9.8 * Math.tan((20 * Math.PI) / 180)), r: 90 })],
  ['bank, too fast', bankWorking({ degrees: 20, v: 30, r: 90 })],
  ['bank, too slow', bankWorking({ degrees: 20, v: 8, r: 90 })],
  ['cone', coneWorking({ length: 1, degrees: 30, m: 0.5 })],
  ['rise, stays on', riseWorking({ dip: false, v: 15, r: 50, m: 1200 })],
  ['rise, leaves the road', riseWorking({ dip: false, v: 30, r: 50, m: 1200 })],
  ['dip', riseWorking({ dip: true, v: 15, r: 50, m: 1200 })],
];

describe('circular motion exam working', () => {
  it.each(WORKINGS)('writes maths KaTeX can typeset: %s', (_name, steps) => {
    const maths = steps.flatMap(({ text }) => [...text.matchAll(MATHS)].map((match) => match[1] ?? ''));

    expect(maths.length).toBeGreaterThan(0);
    maths.forEach((tex) => expect(() => katex.renderToString(tex, { throwOnError: true })).not.toThrow());
  });

  it.each(WORKINGS)('has four to seven steps with unique titles: %s', (_name, steps) => {
    expect(steps.length).toBeGreaterThanOrEqual(MIN_STEPS);
    expect(steps.length).toBeLessThanOrEqual(MAX_STEPS);
    expect(new Set(steps.map(({ title }) => title)).size).toBe(steps.length);
  });

  it('leaves friction out of the bank working at the design speed, as the exam does', () => {
    const atDesignSpeed = bankWorking({ degrees: 20, v: designSpeed(90, 20), r: 90 });
    const tooFast = bankWorking({ degrees: 20, v: 30, r: 90 });

    expect(atDesignSpeed.map(({ text }) => text).join(' ')).not.toContain('\\mu');
    expect(tooFast.map(({ title }) => title)).toContain('Friction needed');
  });
});
