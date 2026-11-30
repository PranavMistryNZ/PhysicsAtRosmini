import { describe, expect, it } from 'vitest';
import { bridgeForces } from './bridgeMaths';

describe('bridge equations', () => {
  it('splits the bridge weight evenly and moves the truck load from A to B', () => {
    const atA = bridgeForces(8000, 12000, 0);
    const atB = bridgeForces(8000, 12000, 20);

    expect(atA.forceB).toBeCloseTo(atA.bridgeWeight / 2);
    expect(atB.forceA).toBeCloseTo(atB.bridgeWeight / 2);
    expect(atB.forceB + atB.forceA).toBeCloseTo(atB.total);
  });
});
