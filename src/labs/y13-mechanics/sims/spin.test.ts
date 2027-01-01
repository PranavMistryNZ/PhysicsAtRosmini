import { describe, expect, it } from 'vitest';
import { advance, angularMomentumOf, BODY_INERTIA, inertiaAt, kineticAt, MAX_REACH, MIN_REACH, newRun, omegaAt, type SkaterParams } from './spin';

const EMPTY: SkaterParams = { startRevs: 1, hasWeights: false };
const FRAME_SECONDS = 0.01;

describe('spinning skater', () => {
  it('adds two arms of m r squared to the body inertia', () => {
    expect(inertiaAt(0.5, EMPTY)).toBeCloseTo(BODY_INERTIA + 2 * 2.5 * 0.25, 10);
  });

  it('spins at the chosen rate with the arms out', () => {
    expect(omegaAt(MAX_REACH, EMPTY)).toBeCloseTo(2 * Math.PI, 10);
  });

  it('keeps L the same at every reach', () => {
    [MIN_REACH, 0.4, MAX_REACH].forEach((reach) => expect(inertiaAt(reach, EMPTY) * omegaAt(reach, EMPTY)).toBeCloseTo(angularMomentumOf(EMPTY), 10));
  });

  it('spins faster and gains kinetic energy when the arms come in', () => {
    expect(omegaAt(MIN_REACH, EMPTY)).toBeGreaterThan(omegaAt(MAX_REACH, EMPTY));
    expect(kineticAt(MIN_REACH, EMPTY) / kineticAt(MAX_REACH, EMPTY)).toBeCloseTo(inertiaAt(MAX_REACH, EMPTY) / inertiaAt(MIN_REACH, EMPTY), 10);
  });

  it('speeds up more when the hands hold weights', () => {
    const weights = { ...EMPTY, hasWeights: true };

    expect(omegaAt(MIN_REACH, weights)).toBeGreaterThan(omegaAt(MIN_REACH, EMPTY));
  });

  it('moves the hands to the target and stops there', () => {
    const run = { ...newRun(), target: MIN_REACH };
    for (let t = 0; t < 2; t += FRAME_SECONDS) advance(run, EMPTY, FRAME_SECONDS);

    expect(run.reach).toBeCloseTo(MIN_REACH, 10);
  });
});
