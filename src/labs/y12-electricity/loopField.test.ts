import { describe, expect, test } from 'vitest';
import { MAX_FIELD_T, MAX_LENGTH_M, MAX_POSITION, MAX_SPEED, MIN_FIELD_T, MIN_LENGTH_M, MIN_SPEED, START_POSITION, loopReadings } from './loopField';

describe('loopReadings', () => {
  test('gives finite readings at the control limits', () => {
    for (const position of [START_POSITION, 0.3, 0.5, 0.6, MAX_POSITION]) {
      for (const [fieldT, speed, lengthM] of [
        [MIN_FIELD_T, MIN_SPEED, MIN_LENGTH_M],
        [MAX_FIELD_T, MAX_SPEED, MAX_LENGTH_M],
      ] as const) {
        const { volts, amps, force } = loopReadings(position, speed, fieldT, lengthM, true);
        expect([volts, amps, force].every(Number.isFinite)).toBe(true);
      }
    }
  });

  test('both sides cancel when the loop is fully inside the field', () => {
    expect(loopReadings(0.45, 0.12, 0.5, 0.12, true)).toMatchObject({ volts: 0, state: 'FULLY INSIDE' });
  });

  test('entering and leaving give opposite voltages', () => {
    expect(loopReadings(0.25, 0.12, 0.5, 0.12, true).volts).toBeGreaterThan(0);
    expect(loopReadings(0.6, 0.12, 0.5, 0.12, true).volts).toBeLessThan(0);
  });
});
