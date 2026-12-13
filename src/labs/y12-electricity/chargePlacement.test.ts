import { describe, expect, test } from 'vitest';
import { MARKED_POINTS, MAX_HEIGHT, MIN_HEIGHT, chargeOf, fieldStrength, forceOn, weightOf } from './chargePlacement';
import { ELECTRON_CHARGE_C } from './plates';

const VOLTS = 500;
const GAP_M = 0.02;

describe('charge between plates', () => {
  test('field is the voltage divided by the gap', () => {
    expect(fieldStrength(VOLTS, GAP_M)).toBeCloseTo(25000);
  });

  test('the marked points are different places inside the gap', () => {
    const heights = MARKED_POINTS.map(({ height }) => height);
    const columns = MARKED_POINTS.map(({ x }) => x);

    expect(new Set(heights).size).toBe(MARKED_POINTS.length);
    expect(new Set(columns).size).toBe(MARKED_POINTS.length);
    expect(heights.every((height) => height >= MIN_HEIGHT && height <= MAX_HEIGHT)).toBe(true);
  });

  test('doubling the voltage doubles the force', () => {
    expect(forceOn('proton', 2 * VOLTS, GAP_M)).toBeCloseTo(2 * forceOn('proton', VOLTS, GAP_M), 25);
  });

  test('doubling the gap halves the force', () => {
    expect(forceOn('proton', VOLTS, 2 * GAP_M)).toBeCloseTo(forceOn('proton', VOLTS, GAP_M) / 2, 25);
  });

  test('an alpha particle feels twice the force of a proton', () => {
    expect(forceOn('alpha', VOLTS, GAP_M)).toBeCloseTo(2 * forceOn('proton', VOLTS, GAP_M), 25);
  });

  test('an electron is pushed against the field and a proton along it', () => {
    expect(forceOn('electron', VOLTS, GAP_M)).toBeLessThan(0);
    expect(forceOn('proton', VOLTS, GAP_M)).toBeGreaterThan(0);
  });

  test('an oil drop with n extra electrons has charge minus n e', () => {
    expect(chargeOf('drop', 4)).toBeCloseTo(-4 * ELECTRON_CHARGE_C, 25);
  });

  test('the drop weighs more than a proton by far', () => {
    expect(weightOf('drop')).toBeGreaterThan(weightOf('proton'));
  });
});
