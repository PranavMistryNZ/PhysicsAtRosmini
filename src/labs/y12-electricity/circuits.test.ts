import { describe, expect, test } from 'vitest';
import { MAX_RESISTANCE_OHMS, MAX_SUPPLY_VOLTS, MIN_RESISTANCE_OHMS, MIN_SUPPLY_VOLTS, solveCircuit, solveCombination, type CircuitLayout } from './circuits';

const layouts: CircuitLayout[] = ['series', 'parallel', 'combination'];

describe('solveCircuit', () => {
  test.for(layouts)('gives finite values for %s at the control limits', (layout) => {
    for (const [volts, ohms] of [
      [MIN_SUPPLY_VOLTS, MAX_RESISTANCE_OHMS],
      [MAX_SUPPLY_VOLTS, MIN_RESISTANCE_OHMS],
    ] as const) {
      const solved = solveCircuit(layout, volts, [ohms, ohms, ohms]);

      expect([solved.totalResistance, solved.current, ...solved.currents, ...solved.voltages, ...solved.powers].every(Number.isFinite)).toBe(true);
    }
  });

  test('the old worked example gives 8 ohms and 1.5 A for 4, 6 and 12 ohms on 12 V', () => {
    const solved = solveCircuit('combination', 12, [4, 6, 12]);

    expect(solved.totalResistance).toBeCloseTo(8);
    expect(solved.current).toBeCloseTo(1.5);
  });
});

describe('solveCombination', () => {
  test('gives nothing unless every value is positive', () => {
    expect(solveCombination(12, 4, 0, 12)).toBeUndefined();
  });

  test('branch currents add up to the supply current', () => {
    const solved = solveCombination(12, 4, 6, 12);

    expect((solved?.current2 ?? 0) + (solved?.current3 ?? 0)).toBeCloseTo(solved?.current ?? NaN);
  });
});
