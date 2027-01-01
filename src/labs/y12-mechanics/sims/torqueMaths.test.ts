import { describe, expect, it } from 'vitest';
import { overhangTorques, supportForces } from './torqueMaths';

describe('plank overhanging a bench edge', () => {
  it('finds the tipping distance by balancing torques about the edge', () => {
    const plank = overhangTorques(30, 3, 1, 60, 0.2);

    expect(plank.centreArm).toBeCloseTo(0.5);
    expect(plank.tippingDistance).toBeCloseTo((30 * 0.5) / 60);
  });

  it('stays put while the load is closer to the edge than the tipping distance', () => {
    expect(overhangTorques(30, 3, 1, 60, 0.2).tips).toBe(false);
  });

  it('tips once the load is past the tipping distance', () => {
    const plank = overhangTorques(30, 3, 1, 60, 0.3);

    expect(plank.tips).toBe(true);
    expect(plank.clockwise).toBeGreaterThan(plank.anticlockwise);
  });

  it('balances exactly at the tipping distance', () => {
    const { tippingDistance } = overhangTorques(30, 3, 1, 60, 0);
    const plank = overhangTorques(30, 3, 1, 60, tippingDistance);

    expect(plank.clockwise).toBeCloseTo(plank.anticlockwise);
  });
});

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
