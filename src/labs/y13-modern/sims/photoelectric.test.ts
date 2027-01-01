import { describe, expect, it } from 'vitest';
import {
  FREQUENCY_MAX,
  FREQUENCY_MIN,
  FREQUENCY_STEP,
  FREQUENCY_UNIT,
  GRAPH_ENERGY_MAX,
  METALS,
  SATURATION_VOLTAGE,
  VOLTAGE_MAX,
  VOLTAGE_MIN,
  ZERO_VOLTAGE_FRACTION,
  currentVoltageCurve,
  dragFrequency,
  dragIntensity,
  dragVoltage,
  fitLine,
  maxKineticEnergy,
  photocurrent,
  photoelectricWorking,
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

  it('is zero at and below the stopping voltage', () => {
    expect(photocurrent(1.5, 60, -1.5)).toBe(0);
    expect(photocurrent(1.5, 60, -2.5)).toBe(0);
  });

  it('rises between 0 V and saturation voltage', () => {
    const atZero = photocurrent(1.5, 50, 0);
    const mid = photocurrent(1.5, 50, SATURATION_VOLTAGE * 0.5);
    const atSat = photocurrent(1.5, 50, SATURATION_VOLTAGE);

    expect(atZero).toBeCloseTo(ZERO_VOLTAGE_FRACTION * atSat, 10);
    expect(mid).toBeGreaterThan(atZero);
    expect(mid).toBeLessThan(atSat);
  });

  it('is constant above saturation voltage', () => {
    const atSat = photocurrent(1.5, 50, SATURATION_VOLTAGE);

    expect(atSat).toBe(1);
    expect(photocurrent(1.5, 50, SATURATION_VOLTAGE + 0.5)).toBe(atSat);
    expect(photocurrent(1.5, 50, VOLTAGE_MAX)).toBe(atSat);
  });

  it('doubles the current at every voltage when intensity doubles while keeping the stopping voltage', () => {
    const kinetic = 1.5;
    [-2.0, -1.5, -0.75, 0, 0.5, 1.0, 2.5].forEach((voltage) => {
      expect(photocurrent(kinetic, 80, voltage)).toBeCloseTo(2 * photocurrent(kinetic, 40, voltage), 10);
    });
    expect(photocurrent(kinetic, 40, -kinetic)).toBe(0);
    expect(photocurrent(kinetic, 80, -kinetic)).toBe(0);
  });
});

describe('currentVoltageCurve', () => {
  it('samples from VOLTAGE_MIN to VOLTAGE_MAX with exact stopping and saturation kinks', () => {
    const kinetic = 1.25;
    const curve = currentVoltageCurve(kinetic, 60);

    expect(curve[0]?.[0]).toBe(VOLTAGE_MIN);
    expect(curve.at(-1)?.[0]).toBe(VOLTAGE_MAX);
    expect(curve).toContainEqual([-kinetic, 0]);
    expect(curve).toContainEqual([SATURATION_VOLTAGE, photocurrent(kinetic, 60, SATURATION_VOLTAGE)]);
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

describe('photoelectricWorking', () => {
  const SODIUM = 2.28;

  it('works through to the stopping voltage when hf is above the work function', () => {
    const steps = photoelectricWorking(7.5e14, SODIUM);
    const kinetic = maxKineticEnergy(7.5e14, SODIUM).toPrecision(3);

    expect(steps.map((step) => step.title)).toEqual([
      'Photon energy',
      'Work function and threshold',
      'Compare hf with the work function',
      'Maximum kinetic energy',
      'Stopping voltage',
      'Sense check',
    ]);
    expect(steps[3]?.text).toContain(kinetic);
    expect(steps[4]?.text).toContain(`${kinetic}\\,\\mathrm{V}`);
  });

  it('stops at the comparison when hf is below the work function', () => {
    const steps = photoelectricWorking(3e14, SODIUM);

    expect(steps.map((step) => step.title)).toEqual(['Photon energy', 'Work function and threshold', 'Compare hf with the work function']);
    expect(steps[2]?.text).toContain('no electrons are emitted');
  });
});

describe('drag mappings', () => {
  it('rounds and clamps frequency drags by deltaX', () => {
    expect(dragFrequency(7.5, 24, 12)).toBe(9.5);
    expect(dragFrequency(7.5, 1.3, 12)).toBe(7.6);
    expect(dragFrequency(0.6, -500, 12)).toBe(FREQUENCY_MIN);
    expect(dragFrequency(15.5, 500, 12)).toBe(FREQUENCY_MAX);
  });


  it('increases intensity when dragging up and clamps in steps of 5', () => {
    expect(dragIntensity(50, -16, 1.6)).toBe(60);
    expect(dragIntensity(50, 16, 1.6)).toBe(40);
    expect(dragIntensity(10, 500, 1.6)).toBe(0);
    expect(dragIntensity(90, -500, 1.6)).toBe(100);
  });

  it('rounds and clamps collector voltage drags by deltaX', () => {
    expect(dragVoltage(0, 26, 26)).toBe(1);
    expect(dragVoltage(0, -13.5, 26)).toBe(-0.52);
    expect(dragVoltage(0, -500, 26)).toBe(VOLTAGE_MIN);
    expect(dragVoltage(0, 500, 26)).toBe(VOLTAGE_MAX);
  });
});
