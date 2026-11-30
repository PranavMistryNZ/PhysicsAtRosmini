import { describe, expect, it } from 'vitest';
import { supportForces } from './torqueMaths';

describe('torque and balance equations', () => {
  it('shares the weight between the supports so forces and torques both balance', () => {
    const s = supportForces(20, 4, 60, 1);

    expect(s.forceA + s.forceB).toBeCloseTo(s.totalWeight);
    expect(s.forceB * 4).toBeCloseTo(s.clockwise);
    expect(s.tips).toBe(false);
  });

  it('tips when the cargo overhangs far enough that support A would need to pull down', () => {
    const s = supportForces(5, 2, 100, 4);

    expect(s.tips).toBe(true);
    expect(Number.isFinite(s.forceB)).toBe(true);
  });
});
