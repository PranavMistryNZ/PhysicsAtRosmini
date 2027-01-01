import { describe, expect, test } from 'vitest';
import { MAX_FIELD_T, MAX_LENGTH_M, MAX_OHMS, MAX_SPEED, MIN_FIELD_T, MIN_LENGTH_M, MIN_OHMS, MIN_SPEED, advanceRod, handMotion, rodReadings } from './slidingRod';

describe('rodReadings', () => {
  test('gives finite readings at the control limits', () => {
    for (const [fieldT, speed, lengthM, ohms] of [
      [MIN_FIELD_T, MIN_SPEED, MIN_LENGTH_M, MAX_OHMS],
      [MAX_FIELD_T, MAX_SPEED, MAX_LENGTH_M, MIN_OHMS],
    ] as const) {
      expect(Object.values(rodReadings(fieldT, speed, lengthM, ohms)).every(Number.isFinite)).toBe(true);
    }
  });

  test('the push does work at the same rate as the bulb gets energy', () => {
    const { force, power } = rodReadings(0.5, 2, 0.4, 2);
    expect(force * 2).toBeCloseTo(power, 12);
  });

  test.for(['open', 'moving'] as const)('the rod still has BvL across it but no current flows when the stage is %s', (stage) => {
    const { volts, amps, force } = rodReadings(0.5, 2, 0.4, 2, stage);
    expect(volts).toBeCloseTo(0.4, 12);
    expect([amps, force]).toEqual([0, 0]);
  });
});

describe('advanceRod', () => {
  test('wraps back to the start after leaving the right end', () => {
    expect(advanceRod(0.89, true, MAX_SPEED, 10)).toBe(0.3);
  });
});

describe('handMotion', () => {
  test('a drag moves the rod at the speed advanceRod would need for the same distance', () => {
    const { speed, isPushedRight } = handMotion(0.5, 0.4, 0.5);
    expect(isPushedRight).toBe(false);
    expect(advanceRod(0.5, false, speed, 0.5)).toBeCloseTo(0.4, 12);
  });

  test('a fast flick is capped at the top speed and a frame with no time gives no speed', () => {
    expect(handMotion(0.3, 0.9, 0.01).speed).toBe(MAX_SPEED);
    expect(handMotion(0.3, 0.9, 0).speed).toBe(0);
  });
});
