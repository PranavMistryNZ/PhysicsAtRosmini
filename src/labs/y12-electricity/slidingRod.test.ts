import { describe, expect, test } from 'vitest';
import { MAX_FIELD_T, MAX_LENGTH_M, MAX_OHMS, MAX_SPEED, MIN_FIELD_T, MIN_LENGTH_M, MIN_OHMS, MIN_SPEED, advanceRod, rodReadings } from './slidingRod';

describe('rodReadings', () => {
  test('gives finite readings at the control limits', () => {
    for (const [fieldT, speed, lengthM, ohms] of [
      [MIN_FIELD_T, MIN_SPEED, MIN_LENGTH_M, MAX_OHMS],
      [MAX_FIELD_T, MAX_SPEED, MAX_LENGTH_M, MIN_OHMS],
    ] as const) {
      expect(Object.values(rodReadings(fieldT, speed, lengthM, ohms)).every(Number.isFinite)).toBe(true);
    }
  });

  test('the push does work at the same rate as the resistor gets energy', () => {
    const { force, power } = rodReadings(0.5, 2, 0.4, 2);
    expect(force * 2).toBeCloseTo(power, 12);
  });
});

describe('advanceRod', () => {
  test('wraps back to the start after leaving the right end', () => {
    expect(advanceRod(0.89, true, MAX_SPEED, 10)).toBe(0.3);
  });
});
