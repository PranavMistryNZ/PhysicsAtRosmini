import { describe, expect, test } from 'vitest';
import { MAX_DROP_GAP_MM, MAX_DROP_MASS, MAX_DROP_VOLTS, MAX_ELECTRONS, MIN_DROP_GAP_MM, MIN_DROP_MASS, MIN_ELECTRONS, balanceState, dropReadings, nextDropHeight } from './millikan';

describe('Millikan drop', () => {
  test.for([
    [0, MIN_DROP_GAP_MM, MIN_ELECTRONS, MAX_DROP_MASS],
    [MAX_DROP_VOLTS, MAX_DROP_GAP_MM, MAX_ELECTRONS, MIN_DROP_MASS],
  ])('gives finite readings at the control limits %j', (limits) => {
    const [volts, gapMm, electrons, mass] = limits as [number, number, number, number];

    expect(Object.values(dropReadings(volts, gapMm, electrons, mass)).every((value) => Number.isFinite(Number(value)))).toBe(true);
  });

  test('the drop hangs still at its balance voltage', () => {
    const { balanceVolts } = dropReadings(300, 10, 5, 1.6);

    expect(dropReadings(balanceVolts, 10, 5, 1.6).isBalanced).toBe(true);
  });

  test('the balance state says whether the drop rises, falls or hangs still', () => {
    expect(balanceState(1)).toBe('balanced');
    expect(balanceState(1.5)).toBe('rises');
    expect(balanceState(0.5)).toBe('falls');
  });

  test('the drop rises when the electric force beats the weight and stays between the plates', () => {
    expect(nextDropHeight(0.5, 2, 1)).toBeGreaterThan(0.5);
    expect(nextDropHeight(0.9, 50, 10)).toBe(0.95);
  });
});
