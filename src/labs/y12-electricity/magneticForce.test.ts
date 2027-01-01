import { describe, expect, test } from 'vitest';
import { MAX_CHARGE_FIELD_MT, MAX_CURRENT_A, MAX_FIELD_T, MAX_LENGTH_M, MAX_SPEED_MEGA, MIN_CHARGE_FIELD_MT, MIN_CURRENT_A, MIN_FIELD_T, MIN_LENGTH_M, MIN_SPEED_MEGA, chargeReadings, forcePointsUp, wireForce } from './magneticForce';

describe('magnetic force', () => {
  test.for(['electron', 'proton'] as const)('gives finite readings for a %s at the control limits', (particle) => {
    for (const fieldMilliTesla of [MIN_CHARGE_FIELD_MT, MAX_CHARGE_FIELD_MT]) {
      for (const speed of [MIN_SPEED_MEGA, MAX_SPEED_MEGA]) {
        expect(Object.values(chargeReadings(fieldMilliTesla, speed, particle)).every(Number.isFinite)).toBe(true);
      }
    }
  });

  test('gives finite wire force at the control limits', () => {
    expect(Number.isFinite(wireForce(MIN_FIELD_T, MIN_CURRENT_A, MIN_LENGTH_M))).toBe(true);
    expect(Number.isFinite(wireForce(MAX_FIELD_T, MAX_CURRENT_A, MAX_LENGTH_M))).toBe(true);
  });

  test('a wire at an angle feels only BIL sin θ: full at 90°, half at 30°, none along the field', () => {
    expect(wireForce(0.3, 5, 0.2)).toBeCloseTo(0.3, 12);
    expect(wireForce(0.3, 5, 0.2, 30)).toBeCloseTo(0.15, 12);
    expect(wireForce(0.3, 5, 0.2, 0)).toBeCloseTo(0, 12);
  });

  test('the slap rule reverses for an electron and for a field out of the page', () => {
    expect(forcePointsUp('wire', true, 'right', 'electron')).toBe(true);
    expect(forcePointsUp('charge', true, 'right', 'electron')).toBe(false);
    expect(forcePointsUp('charge', false, 'right', 'proton')).toBe(false);
  });
});
