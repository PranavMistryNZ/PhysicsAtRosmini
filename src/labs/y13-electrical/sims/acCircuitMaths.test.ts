import { describe, expect, it } from 'vitest';
import { acCircuitWorking, seriesCircuit, type SeriesCircuit } from './acCircuitMaths';

const lcr: SeriesCircuit = { voltageRms: 12, frequency: 100, resistance: 20, inductance: 0.1, capacitance: 20e-6 };
const text = (circuit: SeriesCircuit) => acCircuitWorking(circuit).map((step) => `${step.title}: ${step.text}`).join('\n');

describe('series circuit maths', () => {
  it('gives the reactances, impedance and voltages that add as phasors', () => {
    const result = seriesCircuit(lcr);

    expect(result.inductiveReactance).toBeCloseTo(62.83, 2);
    expect(result.capacitiveReactance).toBeCloseTo(79.58, 2);
    expect(result.impedance).toBeCloseTo(Math.hypot(20, 62.83 - 79.58), 1);
    expect(Math.hypot(result.voltageR, result.voltageL - result.voltageC)).toBeCloseTo(12, 9);
  });

  it('has a negative phase when the supply voltage lags the current', () => {
    expect(seriesCircuit(lcr).phase).toBeLessThan(0);
    expect(seriesCircuit({ ...lcr, capacitance: undefined }).phase).toBeGreaterThan(0);
  });

  it('leaves out the absent part and gives no resonant frequency without both', () => {
    const rl = seriesCircuit({ ...lcr, capacitance: undefined });

    expect(rl.capacitiveReactance).toBe(0);
    expect(rl.resonantFrequency).toBeUndefined();
    expect(seriesCircuit(lcr).resonantFrequency).toBeCloseTo(112.54, 1);
  });

  it('has impedance R and no phase at resonance', () => {
    const atResonance = seriesCircuit({ ...lcr, frequency: seriesCircuit(lcr).resonantFrequency ?? 0 });

    expect(atResonance.impedance).toBeCloseTo(20, 6);
    expect(atResonance.phase).toBeCloseTo(0, 6);
  });
});

describe('series circuit working', () => {
  it('tells the student to raise f when the supply lags, and gives the C for resonance', () => {
    const working = text(lcr);

    expect(working).toContain('lags');
    expect(working).toContain('**raise**');
    expect(working).toContain('Capacitance for resonance');
    expect(working).toContain('$\\mathrm{I} = \\frac{V}{R}');
  });

  it('tells the student to lower f when the supply leads', () => {
    const working = text({ ...lcr, frequency: 400 });

    expect(working).toContain('leads');
    expect(working).toContain('**lower**');
  });

  it('reports resonance already reached at f0', () => {
    expect(text({ ...lcr, frequency: seriesCircuit(lcr).resonantFrequency ?? 0 })).toContain('already at resonance');
  });

  it('has no resonance steps for an RL circuit', () => {
    const working = text({ ...lcr, capacitance: undefined });

    expect(working).toContain('leads');
    expect(working).not.toContain('Resonant frequency');
  });
});
