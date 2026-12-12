import { describe, expect, it } from 'vitest';
import { currentPhase, lcrAt, lcrRegion, opposition, phasorSum, resonanceExponent, resonantHertz, rmsValues, rmsWorking, type LcrParts } from './acMaths';

const parts: LcrParts = { ohms: 20, henries: 0.1, farads: 10e-6 };

describe('rms maths', () => {
  it('gives a peak of root two times the rms and half the peak power on average', () => {
    const { peakVolts, averagePower, peakPower } = rmsValues(230, 50);

    expect(peakVolts).toBeCloseTo(325.27, 2);
    expect(averagePower).toBeCloseTo(1058, 6);
    expect(peakPower).toBeCloseTo(2 * averagePower, 9);
  });
});

describe('rms working', () => {
  it('shows the peak voltage, rms current and average power for the lamp', () => {
    const text = rmsWorking(230, 50).map((step) => step.text).join('\n');

    expect(text).toContain('325');
    expect(text).toContain('4.6');
    expect(text).toContain('= 1060$ W');
  });
});

describe('reactance maths', () => {
  it('rises with frequency for an inductor and falls for a capacitor', () => {
    expect(opposition('L', 1000)).toBeGreaterThan(opposition('L', 100));
    expect(opposition('C', 1000)).toBeLessThan(opposition('C', 100));
    expect(opposition('R', 1000)).toBe(opposition('R', 10));
  });

  it('has the current lead a capacitor voltage and lag an inductor voltage by a quarter cycle', () => {
    expect(currentPhase('C')).toBeCloseTo(Math.PI / 2, 9);
    expect(currentPhase('L')).toBeCloseTo(-Math.PI / 2, 9);
    expect(currentPhase('R')).toBe(0);
  });
});

describe('series LCR maths', () => {
  it('has the impedance equal the resistance and no phase angle at resonance', () => {
    const atResonance = lcrAt(parts, resonantHertz(parts));

    expect(atResonance.Z).toBeCloseTo(parts.ohms, 6);
    expect(atResonance.phi).toBeCloseTo(0, 9);
    expect(lcrRegion(atResonance)).toBe('resonance');
  });

  it('finds 159 Hz for 50 mH and 20 uF', () => {
    expect(resonantHertz({ ohms: 12, henries: 0.05, farads: 20e-6 })).toBeCloseTo(159.15, 2);
  });

  it('is capacitive below resonance and inductive above it', () => {
    const f0 = resonantHertz(parts);

    expect(lcrRegion(lcrAt(parts, f0 / 3))).toBe('below');
    expect(lcrRegion(lcrAt(parts, f0 * 3))).toBe('above');
  });

  it('keeps the tuned frequency slider value inside its range', () => {
    expect(resonanceExponent({ ohms: 20, henries: 1e-6, farads: 1e-9 })).toBe(3.5);
    expect(resonanceExponent({ ohms: 20, henries: 100, farads: 1 })).toBe(1);
  });

  it('adds the voltages as a right-angled triangle, with the impedance triangle the same shape', () => {
    const hertz = 300;
    const voltages = phasorSum(parts, hertz, 'V');
    const impedances = phasorSum(parts, hertz, 'Z');

    expect(voltages.resultant).toBeCloseTo(10, 9);
    expect(impedances.resultant).toBeCloseTo(lcrAt(parts, hertz).Z, 9);
    expect(voltages.phi).toBeCloseTo(impedances.phi, 9);
  });
});
