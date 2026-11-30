import { describe, expect, it } from 'vitest';
import { batteryReadings, fitLine, mysteryCell } from './batteryMaths';
import { DEFAULT_CHOICES, junctionEquation, loopEquation, signedCurrents, solveCircuit } from './kirchhoffMaths';

describe('battery maths', () => {
  it('stays finite at the control limits', () => {
    for (const emf of [1.5, 12]) for (const internal of [0.1, 5]) for (const load of [0.2, 30]) expect(Object.values(batteryReadings({ emf, internal, load })).every(Number.isFinite)).toBe(true);
  });

  it('fits emf and internal resistance from recorded readings', () => {
    const points = [1, 2, 3].map((current) => [current, 6 - 1.5 * current] as const);

    expect(fitLine(points)).toEqual({ gradient: -1.5, intercept: 6 });
    expect(fitLine(points.slice(0, 2))).toBeUndefined();
  });

  it('draws a mystery cell inside the old ranges', () => {
    expect(mysteryCell(() => 0)).toEqual({ emf: 3, internal: 0.5 });
    expect(mysteryCell(() => 1)).toEqual({ emf: 10, internal: 3 });
  });
});

describe('Kirchhoff maths', () => {
  const circuit = { e1: 12, r1: 4, e2: 6, r2: 2, r3: 6 };

  it('balances the junction and both loops for the starting values', () => {
    const values = signedCurrents(circuit, DEFAULT_CHOICES);

    expect(junctionEquation(values, DEFAULT_CHOICES).sum).toBeCloseTo(0);
    expect(loopEquation('left', circuit, values, DEFAULT_CHOICES).sum).toBeCloseTo(0);
    expect(loopEquation('right', circuit, values, DEFAULT_CHOICES).sum).toBeCloseTo(0);
    expect(solveCircuit(circuit).topVolts).toBeCloseTo(6.5455, 3);
  });

  it('stays balanced when every arrow and loop is reversed', () => {
    const choices = { d: [-1, -1, -1], left: -1, right: -1 } as const;
    const values = signedCurrents(circuit, choices);

    expect(junctionEquation(values, choices).sum).toBeCloseTo(0);
    expect(loopEquation('left', circuit, values, choices).sum).toBeCloseTo(0);
    expect(loopEquation('right', circuit, values, choices).sum).toBeCloseTo(0);
  });
});
