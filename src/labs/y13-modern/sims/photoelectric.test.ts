import { describe, expect, it } from 'vitest';
import {
  FREQUENCY_MAX,
  FREQUENCY_MIN,
  FREQUENCY_STEP,
  FREQUENCY_UNIT,
  GRAPH_ENERGY_MAX,
  METALS,
  VOLTAGE_MIN,
  fitLine,
  maxKineticEnergy,
  photocurrent,
  stoppingVoltage,
} from './photoelectric';

const frequencySettings = () => {
  const steps = Math.round((FREQUENCY_MAX - FREQUENCY_MIN) / FREQUENCY_STEP);

  return Array.from({ length: steps + 1 }, (_, index) => (FREQUENCY_MIN + index * FREQUENCY_STEP) * FREQUENCY_UNIT);
};

const emittingSettings = () =>
  METALS.flatMap(({ name, workFunction }) =>
    frequencySettings()
      .map((frequency) => ({ name, frequency, kinetic: maxKineticEnergy(frequency, workFunction) }))
      .filter(({ kinetic }) => kinetic > 0),
  );

describe('collector voltage range', () => {
  it('reaches the stopping voltage at every metal and frequency', () => {
    const outOfReach = emittingSettings().filter(({ kinetic }) => stoppingVoltage(kinetic) < VOLTAGE_MIN);

    expect(outOfReach).toEqual([]);
  });

  it('is not wider than it needs to be to find the stopping voltage', () => {
    const deepest = Math.min(...emittingSettings().map(({ kinetic }) => stoppingVoltage(kinetic)));

    expect(VOLTAGE_MIN - deepest).toBeLessThan(0.1);
  });
});

describe('graph range', () => {
  it('holds the maximum kinetic energy at every metal and frequency', () => {
    const largest = Math.max(...emittingSettings().map(({ kinetic }) => kinetic));

    expect(GRAPH_ENERGY_MAX).toBeGreaterThanOrEqual(largest);
  });
});

describe('photocurrent', () => {
  it('is zero below the threshold frequency however bright the light', () => {
    expect(photocurrent(-0.5, 100, 0)).toBe(0);
  });

  it('falls to zero at the stopping voltage', () => {
    expect(photocurrent(1.5, 60, -1.5)).toBe(0);
  });

  it('is the full current once the collector is positive', () => {
    expect(photocurrent(1.5, 50, 1)).toBe(1);
  });
});

describe('fitLine', () => {
  it('recovers the gradient and threshold from points on a straight line', () => {
    const workFunction = 2.28;
    const points = [6e14, 9e14, 12e14].map((frequency) => ({ frequency, kinetic: (6.63e-34 * frequency) / 1.6e-19 - workFunction }));

    const fit = fitLine(points);

    expect(fit!.gradient / (6.63e-34 / 1.6e-19)).toBeCloseTo(1, 6);
    expect(fit!.intercept).toBeCloseTo(-workFunction, 6);
    expect(fit!.thresholdFrequency / ((workFunction * 1.6e-19) / 6.63e-34)).toBeCloseTo(1, 6);
  });

  it('needs two points at different frequencies', () => {
    expect(fitLine([{ frequency: 5e14, kinetic: 1 }])).toBeUndefined();
    expect(fitLine([{ frequency: 5e14, kinetic: 1 }, { frequency: 5e14, kinetic: 1.1 }])).toBeUndefined();
  });
});
