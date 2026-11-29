import { describe, expect, test } from 'vitest';
import { MAX_CURRENT_A, MAX_TURNS, MIN_CURRENT_A, MIN_TURNS, solenoidStrength, wireField } from './currentFields';

describe('currentFields', () => {
  test('gives finite wire readings with the compass on the wire and at the current limits', () => {
    for (const amps of [MIN_CURRENT_A, 0, MAX_CURRENT_A]) {
      const { distance, direction, tesla } = wireField(amps, 0, 0);
      expect([distance, tesla, ...direction].every(Number.isFinite)).toBe(true);
    }
  });

  test('gives finite solenoid strength at the control limits', () => {
    for (const turns of [MIN_TURNS, MAX_TURNS]) {
      expect(Number.isFinite(solenoidStrength(MIN_CURRENT_A, turns, 'iron'))).toBe(true);
      expect(Number.isFinite(solenoidStrength(MAX_CURRENT_A, turns, 'air'))).toBe(true);
    }
  });
});
