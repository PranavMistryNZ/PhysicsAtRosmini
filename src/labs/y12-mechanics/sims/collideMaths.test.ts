import { describe, expect, it } from 'vitest';
import { isGuessOnTarget, solveCollision } from './collideMaths';

const SETTINGS = { mA: 2, vA: 3, mB: 3, vB: 0 };

describe('collision equations', () => {
  it('conserves momentum when the craft dock and loses kinetic energy', () => {
    const result = solveCollision(SETTINGS, 'stick');

    expect(result.fa).toBeCloseTo(1.2);
    expect(result.pAfter).toBeCloseTo(result.pBefore);
    expect(result.ekAfter).toBeLessThan(result.ekBefore);
  });

  it('conserves momentum and kinetic energy in an elastic bounce', () => {
    const result = solveCollision(SETTINGS, 'elastic');

    expect(result.pAfter).toBeCloseTo(result.pBefore);
    expect(result.ekAfter).toBeCloseTo(result.ekBefore);
  });

  it('leaves the velocities alone when A never catches B', () => {
    const result = solveCollision({ ...SETTINGS, vA: 0 }, 'stick');

    expect(result).toMatchObject({ meets: false, fa: 0, fb: 0 });
  });

  it('accepts a guess within the tolerance only', () => {
    expect(isGuessOnTarget(1.21, 1.2)).toBe(true);
    expect(isGuessOnTarget(2, 1.2)).toBe(false);
  });
});
