import { describe, expect, it } from 'vitest';
import { combineCapacitors, combineWorking } from './combineMaths';
import { plateReadings } from './plateMaths';
import { capacitorVolts, circuitCurrent, dischargeTimeConstant, rcEnergies, rcWorking, timeConstant } from './rcMaths';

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

  it('combine working states the total capacitance and the effect on charge and tau for each arrangement', () => {
    const series = combineWorking('ser', 12, 2, 6, 4).map((step) => step.text);
    const parallel = combineWorking('par', 12, 2, 6, 4).map((step) => step.text);
    const mixed = combineWorking('mix', 12, 2, 6, 4).map((step) => step.text);

    expect(series[0]).toContain('C_{T} = 1.5');
    expect(series[2]).toContain('9');
    expect(series.at(-1)).toContain('shorter');
    expect(parallel[0]).toContain('C_{T} = C_{1} + C_{2} = 2 + 6 = 8');
    expect(parallel.at(-1)).toContain('longer');
    expect(mixed[0]).toContain('C_{23} = C_{2} + C_{3} = 6 + 4 = 10');
    expect(mixed[2]).toContain('V_{23}');
  });

  it('RC circuit through the bulb discharges with a longer tau and a smaller starting resistor voltage', () => {
    const parts = { emf: 12, ohms: 10e3, farads: 470e-6, bulbOhms: 10e3 };
    const plain = { ...parts, bulbOhms: 0 };

    expect(dischargeTimeConstant(parts)).toBeCloseTo(9.4);
    expect(dischargeTimeConstant(plain)).toBeCloseTo(timeConstant(plain));
    expect(circuitCurrent({ pos: 'B', t: 0, startVolts: 12 }, parts) * parts.ohms).toBeCloseTo(-6);
    expect(capacitorVolts({ pos: 'B', t: 9.4, startVolts: 12 }, parts)).toBeCloseTo(12 * Math.exp(-1));
  });

  it('energy supplied while charging is twice the energy stored, and the rest is heat in R', () => {
    const parts = { emf: 12, ohms: 10e3, farads: 470e-6, bulbOhms: 0 };
    const { stored, supplied, lostInR } = rcEnergies({ pos: 'A', t: 60, startVolts: 0 }, parts);

    expect(supplied).toBeCloseTo(2 * stored);
    expect(lostInR).toBeCloseTo(stored);
  });

  it('discharge heat is split between R and the bulb in proportion to their resistances', () => {
    const parts = { emf: 12, ohms: 10e3, farads: 470e-6, bulbOhms: 30e3 };
    const { stored, supplied, lostInR, lostInBulb } = rcEnergies({ pos: 'B', t: 600, startVolts: 12 }, parts);

    expect(supplied).toBe(0);
    expect(stored).toBeCloseTo(0);
    expect(lostInR + lostInBulb).toBeCloseTo(0.5 * parts.farads * 144);
    expect(lostInBulb).toBeCloseTo(3 * lostInR);
  });

  it('RC working gives the 63% values and covers discharge through R alone and through the bulb', () => {
    const through = rcWorking({ emf: 12, ohms: 10e3, farads: 470e-6, bulbOhms: 0 });
    const withBulb = rcWorking({ emf: 12, ohms: 10e3, farads: 470e-6, bulbOhms: 10e3 });
    const values = through[1]?.text ?? '';
    const bulbStep = withBulb.find((step) => step.title.includes('bulb'))?.text ?? '';

    expect(through[0]?.text).toContain('4.7');
    expect(values).toContain('V_{1} = 0.63 V_{0} = 0.63 \\times 12 = 7.56');
    expect(values).toContain('10.4');
    expect(through.map((step) => step.title)).toContain('Discharge through R');
    expect(bulbStep).toContain('9.4');
    expect(bulbStep).toContain('= 6\\ \\text{V}');
  });

  it('plate readings stay finite at the control limits', () => {
    const readings = plateReadings({ relativePermittivity: 80, inserted: 1, areaM2: 0.06, gapM: 0.0005 }, 24, undefined);

    expect(Object.values(readings).every(Number.isFinite)).toBe(true);
  });
});
