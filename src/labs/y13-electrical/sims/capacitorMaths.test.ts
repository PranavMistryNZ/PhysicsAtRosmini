import { describe, expect, it } from 'vitest';
import { combineCapacitors } from './combineMaths';
import { plateReadings } from './plateMaths';

describe('capacitor maths', () => {
  it('series capacitors share one charge and their voltages add to the supply', () => {
    const { total, caps } = combineCapacitors('ser', 12, 2, 6, 4);

    expect(total).toBeCloseTo(1.5);
    expect(caps[0]?.microCoulombs).toBeCloseTo(caps[1]?.microCoulombs ?? NaN);
    expect((caps[0]?.volts ?? 0) + (caps[1]?.volts ?? 0)).toBeCloseTo(12);
  });

  it('parallel capacitors share the supply voltage and their capacitances add', () => {
    const { total, caps } = combineCapacitors('par', 12, 2, 6, 4);

    expect(total).toBe(8);
    expect(caps.every((cap) => cap.volts === 12)).toBe(true);
  });

  it('the parallel pair in the mixed arrangement carries the charge of the first capacitor', () => {
    const { caps } = combineCapacitors('mix', 12, 2, 6, 4);

    expect((caps[1]?.microCoulombs ?? 0) + (caps[2]?.microCoulombs ?? 0)).toBeCloseTo(caps[0]?.microCoulombs ?? NaN);
  });

  it('stays finite at the control limits', () => {
    for (const mode of ['ser', 'par', 'mix'] as const) {
      const { total, caps } = combineCapacitors(mode, 24, 0.5, 20, 0.5);

      expect([total, ...caps.flatMap((cap) => [cap.microCoulombs, cap.volts])].every(Number.isFinite)).toBe(true);
    }
  });

  it('plate readings stay finite at the control limits', () => {
    const readings = plateReadings({ relativePermittivity: 80, inserted: 1, areaM2: 0.06, gapM: 0.0005 }, 24, undefined);

    expect(Object.values(readings).every(Number.isFinite)).toBe(true);
  });
});
