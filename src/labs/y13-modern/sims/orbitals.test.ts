import { describe, expect, it } from 'vitest';
import { DOT_COUNT, ORBITALS, sampleOrbital } from './orbitals';

const orbital = (name: string) => ORBITALS.find((candidate) => candidate.name === name)!;
const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

describe('sampleOrbital', () => {
  it('gives the full number of dots for every orbital', () => {
    ORBITALS.forEach((shape) => expect(sampleOrbital(shape, Math.random)).toHaveLength(DOT_COUNT));
  });

  it('puts the 1s cloud at a mean distance of 1.5 Bohr radii', () => {
    const distances = sampleOrbital(orbital('1s'), Math.random).map(([x, y, z]) => Math.hypot(x, y, z));

    expect(mean(distances)).toBeGreaterThan(1.35);
    expect(mean(distances)).toBeLessThan(1.65);
  });

  it('stretches the 2p cloud along z', () => {
    const dots = sampleOrbital(orbital('2p'), Math.random);

    expect(mean(dots.map(([, , z]) => z * z))).toBeGreaterThan(2 * mean(dots.map(([x]) => x * x)));
  });

  it('puts the 2s cloud further out than the 1s cloud', () => {
    const meanDistance = (name: string) => mean(sampleOrbital(orbital(name), Math.random).map(([x, y, z]) => Math.hypot(x, y, z)));

    expect(meanDistance('2s')).toBeGreaterThan(meanDistance('1s'));
  });
});
