import { describe, expect, it } from 'vitest';
import { batteryReadings, batteryWorking, parallelResistance } from './batteryMaths';
import { DEFAULT_CHOICES, kirchhoffWorking, signedCurrents } from './kirchhoffMaths';

const CIRCUIT = { e1: 12, e2: 6, r1: 4, r2: 2, r3: 6 };

describe('battery working', () => {
  it('closing a parallel load raises the current and lost volts and lowers the terminal voltage', () => {
    const alone = batteryReadings({ emf: 9, internal: 1.5, load: 6 });
    const both = batteryReadings({ emf: 9, internal: 1.5, load: parallelResistance(6, 6) });

    expect(parallelResistance(6, 6)).toBe(3);
    expect(both.current).toBeGreaterThan(alone.current);
    expect(both.lost).toBeGreaterThan(alone.lost);
    expect(both.volts).toBeLessThan(alone.volts);
  });

  it('the working finds r from the meter readings and gives the numbers after closing the switch', () => {
    const steps = batteryWorking(9, 1.5, 6, 6);

    expect(steps[0]?.text).toContain('9');
    expect(steps[1]?.text).toContain('r = \\frac{\\varepsilon - V}{\\mathrm{I}}');
    expect(steps[1]?.text).toContain('1.5\\ \\Omega');
    expect(steps[2]?.text).toContain('R_{ext} = \\frac{R_{1}R_{2}}{R_{1} + R_{2}}');
    expect(steps[3]?.text).toContain('\\mathrm{I}r = 2 \\times 1.5 = 3');
    expect(steps[3]?.text).toContain('V = \\varepsilon - \\mathrm{I}r = 6');
  });
});

describe('Kirchhoff working', () => {
  it('writes both loop equations with the component values and gives each current', () => {
    const steps = kirchhoffWorking(CIRCUIT, DEFAULT_CHOICES);

    expect(steps.map((step) => step.title)).toEqual(['Directions', 'Junction rule', 'Left loop (voltage rule)', 'Right loop (voltage rule)', 'Solve simultaneously', 'Check', 'Meaning of the signs']);
    expect(steps[2]?.text).toContain('12 -4I_1 -6I_3 = 0');
    expect(steps[4]?.text).toContain('1.36');
    expect(steps[4]?.text).toContain('0.27');
    expect(steps[4]?.text).toContain('1.09');
    expect(steps[6]?.text).toContain('All three currents are positive');
  });

  it('a negative current is turned into a flow the other way', () => {
    const circuit = { e1: 6, e2: 12, r1: 2, r2: 4, r3: 6 };
    const [first] = signedCurrents(circuit, DEFAULT_CHOICES);
    const sign = kirchhoffWorking(circuit, DEFAULT_CHOICES).at(-1)?.text ?? '';

    expect(first).toBeLessThan(0);
    expect(sign).toContain('is negative, so it flows the other way');
    expect(sign).toContain('down towards Y');
  });
});
