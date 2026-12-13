import { describe, expect, test } from 'vitest';
import { formatReading, solveMeters, type Ohms } from './meters';

const SUPPLY_VOLTS = 12;
const OHMS: Ohms = [4, 8];
const NO_METERS = { ammeters: [], voltmeters: [] } as const;

describe('solveMeters in series', () => {
  test('an ammeter reads the same current at every position', () => {
    const { ammeters } = solveMeters('series', SUPPLY_VOLTS, OHMS, { ammeters: ['a1', 'a2', 'a3'], voltmeters: [] });

    expect(ammeters.a1).toBeCloseTo(1, 4);
    expect(ammeters.a2).toBeCloseTo(1, 4);
    expect(ammeters.a3).toBeCloseTo(1, 4);
  });

  test('a voltmeter across a plain wire reads 0', () => {
    const { voltmeters } = solveMeters('series', SUPPLY_VOLTS, OHMS, { ammeters: [], voltmeters: ['wire'] });

    expect(voltmeters.wire).toBeCloseTo(0, 4);
  });

  test('voltmeters across components in series add up to the supply voltage', () => {
    const { voltmeters } = solveMeters('series', SUPPLY_VOLTS, OHMS, { ammeters: [], voltmeters: ['r1', 'r2', 'supply'] });

    expect((voltmeters.r1 ?? 0) + (voltmeters.r2 ?? 0)).toBeCloseTo(voltmeters.supply ?? NaN, 3);
    expect(voltmeters.r1).toBeCloseTo(4, 3);
  });

  test('an ammeter connected across R1 shorts it and the supply current rises', () => {
    const normal = solveMeters('series', SUPPLY_VOLTS, OHMS, NO_METERS);
    const shorted = solveMeters('series', SUPPLY_VOLTS, OHMS, { ammeters: ['across-r1'], voltmeters: [] });

    expect(shorted.currents[0]).toBeCloseTo(0, 4);
    expect(shorted.supplyCurrent).toBeGreaterThan(normal.supplyCurrent);
    expect(shorted.supplyCurrent).toBeCloseTo(SUPPLY_VOLTS / OHMS[1], 3);
  });

  test('a voltmeter in the main line lets almost no current through and reads about the supply voltage', () => {
    const { supplyCurrent, voltmeters } = solveMeters('series', SUPPLY_VOLTS, OHMS, { ammeters: [], voltmeters: ['in-line'] });

    expect(supplyCurrent).toBeCloseTo(0, 5);
    expect(voltmeters['in-line']).toBeCloseTo(SUPPLY_VOLTS, 3);
  });
});

describe('solveMeters in parallel', () => {
  test('a voltmeter across each branch reads the supply voltage', () => {
    const { voltmeters } = solveMeters('parallel', SUPPLY_VOLTS, OHMS, { ammeters: [], voltmeters: ['r1', 'r2', 'supply'] });

    expect(voltmeters.r1).toBeCloseTo(SUPPLY_VOLTS, 3);
    expect(voltmeters.r2).toBeCloseTo(SUPPLY_VOLTS, 3);
  });

  test('the branch ammeters add up to the main-line ammeter', () => {
    const { ammeters } = solveMeters('parallel', SUPPLY_VOLTS, OHMS, { ammeters: ['a1', 'a2', 'a3'], voltmeters: [] });

    expect(ammeters.a2).toBeCloseTo(3, 4);
    expect(ammeters.a3).toBeCloseTo(1.5, 4);
    expect((ammeters.a2 ?? 0) + (ammeters.a3 ?? 0)).toBeCloseTo(ammeters.a1 ?? NaN, 4);
  });

  test('a voltmeter in the main line lets almost no current through either branch', () => {
    const { currents } = solveMeters('parallel', SUPPLY_VOLTS, OHMS, { ammeters: [], voltmeters: ['in-line'] });

    expect(currents[0]).toBeCloseTo(0, 5);
    expect(currents[1]).toBeCloseTo(0, 5);
  });
});

describe('formatReading', () => {
  test('shows a rounding error as 0 and a real reading with its unit', () => {
    expect(formatReading(1.2e-6, 'A')).toBe('0 A');
    expect(formatReading(1.5, 'A')).toBe('1.5 A');
  });
});
