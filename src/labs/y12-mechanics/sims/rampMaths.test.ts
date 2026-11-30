import { describe, expect, it } from 'vitest';
import { rampForces } from './rampMaths';

describe('ramp equations', () => {
  it('accelerates at g sin(theta) with no friction, whatever the mass', () => {
    expect(rampForces(1, 30, 0).acceleration).toBeCloseTo(9.8 * 0.5);
    expect(rampForces(9, 30, 0).acceleration).toBeCloseTo(9.8 * 0.5);
  });

  it('holds the block when friction can match the pull along the slope', () => {
    const forces = rampForces(4, 10, 0.5);

    expect(forces.slides).toBe(false);
    expect(forces.net).toBe(0);
    expect(forces.friction).toBeCloseTo(forces.along);
    expect(Number.isFinite(rampForces(4, 0, 0).into)).toBe(true);
  });
});
