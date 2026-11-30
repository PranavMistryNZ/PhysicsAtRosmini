import { describe, expect, it } from 'vitest';
import { addForces, resolveForce } from './forceVectorsMaths';

describe('force vector equations', () => {
  it('adds right-angled forces by Pythagoras', () => {
    const { size, direction } = addForces(300, 400, 90);

    expect(size).toBeCloseTo(500);
    expect(direction).toBeCloseTo(53.13, 2);
  });

  it('subtracts opposite forces and shows no resultant when they cancel', () => {
    expect(addForces(300, 400, 180).size).toBeCloseTo(100);
    expect(addForces(300, 300, 180).hasResultant).toBe(false);
  });

  it('resolves a force into parts that rebuild it', () => {
    const { x, y, check } = resolveForce(500, 30);

    expect(x).toBeCloseTo(433.01, 2);
    expect(y).toBeCloseTo(250);
    expect(check).toBeCloseTo(500);
  });
});
