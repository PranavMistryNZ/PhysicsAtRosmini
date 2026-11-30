import { describe, expect, it } from 'vitest';
import { airAccelerationTeX, challengeAnswer, isWithinTolerance, sampleAt, simulate, type Setup } from './verticalMaths';

const drop: Setup = { g: 9.8, height: 20, speed: 0, mass: 1, hasAir: false };

describe('vertical motion equations', () => {
  it('lands a drop from rest at sqrt(2h/g) with speed sqrt(2gh)', () => {
    const flight = simulate(drop);

    expect(flight.T).toBeCloseTo(Math.sqrt((2 * 20) / 9.8), 2);
    expect(Math.abs(flight.land)).toBeCloseTo(Math.sqrt(2 * 9.8 * 20), 2);
    expect(Number.isFinite(sampleAt(flight, flight.T / 2).v)).toBe(true);
  });

  it('keeps the air resistance falling speed below the terminal speed', () => {
    const flight = simulate({ ...drop, height: 60, mass: 0.1, hasAir: true });

    expect(flight.terminalSpeed).toBeCloseTo(Math.sqrt((0.1 * 9.8) / 0.02));
    expect(Math.abs(flight.land)).toBeLessThan(flight.terminalSpeed ?? 0);
  });

  it('shows the air resistance term as adding upwards force while falling', () => {
    const falling = airAccelerationTeX(0.5, 9.8, -5, -9.3);
    const rising = airAccelerationTeX(0.5, 9.8, 5, -10.3);
    expect(falling).toContain('-mg + F_{\\text{air}}');
    expect(falling).toContain('-9.8 + \\dfrac');
    expect(rising).toContain('-mg - F_{\\text{air}}');
    expect(rising).toContain('-9.8 - \\dfrac');
  });

  it('accepts a challenge answer within five percent', () => {
    const flight = simulate(drop);

    expect(isWithinTolerance(challengeAnswer('time', flight, 9.8, 20) * 1.04, flight.T)).toBe(true);
    expect(isWithinTolerance(challengeAnswer('time', flight, 9.8, 20) * 1.2, flight.T)).toBe(false);
  });
});
