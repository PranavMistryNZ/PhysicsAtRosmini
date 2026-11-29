import { describe, expect, test } from 'vitest';
import { MAX_DIVIDER_OHMS, MAX_SUPPLY_VOLTS, MIN_DIVIDER_OHMS, MIN_SUPPLY_VOLTS, dividerReadings, splitTotal } from './voltageDivider';

describe('dividerReadings', () => {
  test.for([0, 200, 1000])('gives finite values at the control limits with a %d ohm load', (load) => {
    for (const volts of [MIN_SUPPLY_VOLTS, MAX_SUPPLY_VOLTS]) {
      for (const [r1, r2] of [
        [MIN_DIVIDER_OHMS, MAX_DIVIDER_OHMS],
        [MAX_DIVIDER_OHMS, MIN_DIVIDER_OHMS],
      ]) {
        expect(Object.values(dividerReadings(volts, r1 ?? 0, r2 ?? 0, load)).every(Number.isFinite)).toBe(true);
      }
    }
  });

  test('a load across R2 lowers the output voltage', () => {
    expect(dividerReadings(12, 600, 300, 200).outputVolts).toBeLessThan(dividerReadings(12, 600, 300, 0).outputVolts);
  });
});

describe('splitTotal', () => {
  test('keeps both resistors within their limits', () => {
    expect(splitTotal(1000, 0.95)).toEqual({ r1: 100, r2: 950 });
    expect(splitTotal(1000, 0.05)).toEqual({ r1: 900, r2: 100 });
  });
});
