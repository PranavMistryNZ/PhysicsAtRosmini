import { describe, expect, it } from 'vitest';
import { maxDistance, newPair, torquesOf } from './seesawMaths';

describe('seesaw equations', () => {
  it('makes pairs that balance within the slider range, in both versions', () => {
    for (const isHard of [false, true]) {
      for (let i = 0; i < 50; i++) {
        const pair = newPair(isHard);
        const balancing = Math.round(((pair.m1 * pair.d1 - (isHard ? 20 * 0.5 : 0)) / pair.m2) * 20) / 20;

        expect(balancing).toBeLessThanOrEqual(maxDistance(isHard));
        expect(torquesOf(pair, balancing, isHard).isBalanced).toBe(true);
      }
    }
  });

  it('tips clockwise when the right-hand child is too far out', () => {
    expect(torquesOf({ m1: 40, d1: 1, m2: 40 }, 2, false).net).toBeGreaterThan(0);
  });
});
