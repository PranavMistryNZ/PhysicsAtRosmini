import { describe, expect, it } from 'vitest';
import { liftFigures, liftNote, powerCalculation } from './powerMaths';

describe('work and power equations', () => {
  it('gives finite work, time and waste for the default lift', () => {
    const f = liftFigures({ mass: 50, height: 5, power: 500, efficiency: 60 });

    expect(f.work).toBeCloseTo(2450);
    expect(f.time).toBeCloseTo(2450 / 300);
    expect(f.waste).toBeCloseTo(500 * f.time - 2450);
    expect(liftNote({ mass: 50, height: 5, power: 500, efficiency: 60 })).toContain('2450');
  });

  it('flags an efficiency over 100% and leaves blanks for unusable input', () => {
    expect(powerCalculation({ mass: 500, height: 12, time: 20, input: 100 }).efficiency).toContain('over 100%');
    expect(powerCalculation({ mass: Number.NaN, height: 12, time: 20, input: 4200 })).toEqual({ work: null, power: null, efficiency: null });
  });
});
