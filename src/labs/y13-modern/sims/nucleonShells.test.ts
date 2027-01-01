import { describe, expect, it } from 'vitest';
import { fillLevels, isClosedShell, SHELL_CAPACITIES, SHELL_NUCLIDES } from './nucleonShells';
import { findNuclide, NUCLIDES, nuclideName } from './nuclides';

const countsOf = (name: string) => {
  const { a, z } = findNuclide(name);

  return [z, a - z];
};

describe('fillLevels', () => {
  it('fills the lowest level first', () => {
    expect(fillLevels(1)).toEqual([1, 0]);
    expect(fillLevels(2)).toEqual([2, 0]);
    expect(fillLevels(3)).toEqual([2, 1]);
    expect(fillLevels(8)).toEqual([2, 6]);
  });

  it('throws when the nucleons do not fit', () => {
    expect(() => fillLevels(9)).toThrow();
  });
});

describe('isClosedShell', () => {
  it('is true only when every occupied level is full', () => {
    expect([2, 8].map(isClosedShell)).toEqual([true, true]);
    expect([1, 3, 4, 6].map(isClosedShell)).toEqual([false, false, false, false]);
  });

  it('closes both shells for helium-4 and oxygen-16 but not lithium-7', () => {
    const isClosed = (name: string) => countsOf(name).every(isClosedShell);

    expect(isClosed('He-4')).toBe(true);
    expect(isClosed('O-16')).toBe(true);
    expect(isClosed('Li-7')).toBe(false);
  });
});

describe('SHELL_NUCLIDES', () => {
  it('names nuclides whose protons and neutrons fit in the levels', () => {
    const capacity = SHELL_CAPACITIES.reduce((sum, level) => sum + level, 0);

    SHELL_NUCLIDES.forEach((name) => {
      expect(NUCLIDES.map(nuclideName)).toContain(name);
      countsOf(name).forEach((count) => expect(count).toBeLessThanOrEqual(capacity));
    });
  });

  it('shows helium-4 more tightly bound per nucleon than lithium-6 and lithium-7', () => {
    const binding = (name: string) => findNuclide(name).bindingPerNucleon;

    expect(binding('He-4')).toBeGreaterThan(binding('Li-6'));
    expect(binding('He-4')).toBeGreaterThan(binding('Li-7'));
  });
});
