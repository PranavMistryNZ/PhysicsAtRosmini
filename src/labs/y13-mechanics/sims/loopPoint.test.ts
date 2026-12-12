import { describe, expect, it } from 'vitest';
import { loopLength, supportForce } from './loop';
import { loopPointAt, placeOf, pointWorking } from './loopPoint';
import { G0 } from './mechCommon';

const R = 5;
const WELL_ROUND = { h: 3 * R, r: R, m: 400 };
const QUARTER = Math.PI / 2;

describe('forces at a point of the loop', () => {
  it.each([
    ['bottom', 0.001],
    ['side', QUARTER],
    ['top', Math.PI],
    ['way down', 1.6 * Math.PI],
  ])('agrees with the running car on the support force at the %s', (_place, theta) => {
    expect(loopPointAt(WELL_ROUND, theta).normal).toBeCloseTo(supportForce(WELL_ROUND, theta * R), 6);
  });

  it.each([
    ['bottom', 0, (centripetal: number, normal: number, weight: number) => normal - weight - centripetal],
    ['side', QUARTER, (centripetal: number, normal: number) => normal - centripetal],
    ['top', Math.PI, (centripetal: number, normal: number, weight: number) => normal + weight - centripetal],
  ])('adds the forces toward the centre to mv^2/r at the %s', (_place, theta, imbalance) => {
    const { centripetal, normal, weight } = loopPointAt(WELL_ROUND, theta);

    expect(imbalance(centripetal, normal, weight)).toBeCloseTo(0, 6);
  });

  it('pushes 6mg harder at the bottom than at the top, whatever the drop', () => {
    const difference = (h: number) => loopPointAt({ ...WELL_ROUND, h }, 0).normal - loopPointAt({ ...WELL_ROUND, h }, Math.PI).normal;

    expect(difference(2.5 * R)).toBeCloseTo(6 * WELL_ROUND.m * G0, 6);
    expect(difference(4 * R)).toBeCloseTo(6 * WELL_ROUND.m * G0, 6);
  });

  it.each([
    ['on the track below the point where it leaves', { h: 2.2 * R }, QUARTER, 'on'],
    ['off the track past the point where it leaves', { h: 2.2 * R }, 0.9 * Math.PI, 'left'],
    ['off the track on the way down when it could not pass the top', { h: 2.2 * R }, 1.7 * Math.PI, 'left'],
    ['on the track on the way down after a drop of 2.5r', { h: 2.5 * R }, 1.7 * Math.PI, 'on'],
    ['out of energy above the drop height when it rolls back', { h: 0.5 * R }, QUARTER, 'short'],
  ] as const)('places the car %s', (_case, patch, theta, reach) => {
    expect(loopPointAt({ ...WELL_ROUND, ...patch }, theta).reach).toBe(reach);
  });

  it('names the bottom, sides and top, and nothing between', () => {
    expect([0, QUARTER, Math.PI, 3 * QUARTER, loopLength(1), 0.3].map(placeOf)).toEqual(['bottom', 'side', 'top', 'side', 'bottom', 'between']);
  });

  it.each([
    ['bottom', 0, 'F_{N} - mg = '],
    ['top', Math.PI, 'F_{N} + mg = '],
    ['side', QUARTER, 'tangential acceleration is $g'],
    ['between', 0.25 * Math.PI, 'F_{N} - mg\\cos\\theta'],
  ])('writes the equation for the %s in the working', (_place, theta, equation) => {
    expect(pointWorking(WELL_ROUND, theta).some((step) => step.text.includes(equation))).toBe(true);
  });

  it('explains in the working when the car is no longer on the track', () => {
    const steps = pointWorking({ ...WELL_ROUND, h: 2.2 * R }, Math.PI);

    expect(steps.at(-1)?.text).toContain('already left the track');
  });
});
