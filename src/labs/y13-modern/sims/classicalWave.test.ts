import { describe, expect, it } from 'vitest';
import { advanceRun, energyRate, newRun, predictedDelay } from './classicalWave';

const STEP_SECONDS = 0.05;
const middle = () => 0.5;

describe('classical wave model', () => {
  it('delivers energy in proportion to amplitude squared', () => {
    expect(energyRate(6, 0.6)).toBeCloseTo(4 * energyRate(3, 0.6));
  });

  it('predicts a delay, never a refusal, for dim waves', () => {
    expect(predictedDelay(0.5, 0.2)).toBeLessThan(Infinity);
    expect(predictedDelay(0, 0.6)).toBe(Infinity);
  });

  it('lets a ball escape with kinetic energy once it has soaked up the escape energy', () => {
    const run = newRun(middle);

    for (let step = 0; step < 20 / STEP_SECONDS; step++) advanceRun(run, STEP_SECONDS, 6, 1, middle);

    expect(run.escaped).toBeGreaterThan(0);
    expect(run.kineticTotal).toBeGreaterThanOrEqual(0);
    expect(run.firstEscape).toBeGreaterThan(0);
  });

  it('lets nothing escape without waves', () => {
    const run = newRun(middle);

    for (let step = 0; step < 20 / STEP_SECONDS; step++) advanceRun(run, STEP_SECONDS, 0, 1, middle);

    expect(run.escaped).toBe(0);
  });
});
