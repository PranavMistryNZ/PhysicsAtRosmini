import { describe, expect, test } from 'vitest';
import { MAX_GAP_MM, MAX_PLATE_VOLTS, MIN_GAP_MM, MIN_PLATE_VOLTS, plateReadings, type Particle } from './plates';

describe('plateReadings', () => {
  test.for<[Particle, number, number]>([
    ['electron', MIN_PLATE_VOLTS, MIN_GAP_MM],
    ['electron', MAX_PLATE_VOLTS, MAX_GAP_MM],
    ['proton', MIN_PLATE_VOLTS, MAX_GAP_MM],
    ['proton', MAX_PLATE_VOLTS, MIN_GAP_MM],
  ])('gives finite values for a %s at %d V and %d mm', ([particle, volts, gapMm]) => {
    const readings = plateReadings(volts, gapMm, particle);

    expect(Object.values(readings).every(Number.isFinite)).toBe(true);
  });

  test('a doubled gap at the same voltage gains the same energy', () => {
    expect(plateReadings(500, 40, 'electron').energy).toBeCloseTo(plateReadings(500, 20, 'electron').energy, 30);
  });
});
