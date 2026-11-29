import { describe, expect, it } from 'vitest';
import { chargeText, particles } from './quarks';

describe('quark charges', () => {
  it.each([
    ['proton', '+1'],
    ['neutron', '0'],
    ['pi+', '+1'],
    ['pi-', '-1'],
    ['K+', '+1'],
    ['lambda', '0'],
    ['omega', '-1'],
  ])('%s has total charge %s', (id, expected) => {
    const particle = particles.find((candidate) => candidate.id === id);

    expect(chargeText(particle!.quarks)).toBe(expected);
  });
});
