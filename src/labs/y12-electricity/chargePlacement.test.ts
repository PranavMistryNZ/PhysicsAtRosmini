import { describe, expect, test } from 'vitest';
import { MARKED_POINTS, MAX_HEIGHT, MIN_HEIGHT, PARTICLES, chargeOf, distanceToPlate, energySplit, fieldStrength, forceOn, releaseReadings, weightOf } from './chargePlacement';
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

  test('a full crossing reaches v = sqrt(2qV/m)', () => {
    const { speed } = releaseReadings('proton', VOLTS, GAP_M, GAP_M);

    expect(speed / Math.sqrt((2 * ELECTRON_CHARGE_C * VOLTS) / PARTICLES.proton.massKg)).toBeCloseTo(1, 10);
  });

  test('released halfway across, the charge gains half the energy of a full crossing', () => {
    const half = releaseReadings('electron', VOLTS, GAP_M, GAP_M / 2).energy;
    const full = releaseReadings('electron', VOLTS, GAP_M, GAP_M).energy;

    expect(half / full).toBeCloseTo(0.5, 10);
  });

  test('a doubled gap at the same voltage gains the same energy over a full crossing', () => {
    const doubled = releaseReadings('electron', VOLTS, 2 * GAP_M, 2 * GAP_M).energy;

    expect(doubled / releaseReadings('electron', VOLTS, GAP_M, GAP_M).energy).toBeCloseTo(1, 10);
  });

  test('potential energy lost equals kinetic energy gained, and the total stays constant', () => {
    const { energy, speed } = releaseReadings('electron', VOLTS, GAP_M, GAP_M);
    const quarter = energySplit(energy, 0.25);

    expect(quarter.potential + quarter.kinetic).toBeCloseTo(energy, 30);
    expect(energySplit(energy, 1).kinetic / (0.5 * PARTICLES.electron.massKg * speed ** 2)).toBeCloseTo(1, 10);
    expect(energySplit(energy, 0).potential).toBe(energy);
  });

  test('a proton travels down to the bottom plate and an electron up to the top plate', () => {
    expect(distanceToPlate('proton', 0.25, GAP_M)).toBeCloseTo(0.25 * GAP_M);
    expect(distanceToPlate('electron', 0.25, GAP_M)).toBeCloseTo(0.75 * GAP_M);
  });
});
