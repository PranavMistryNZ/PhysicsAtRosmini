import { describe, expect, it } from 'vitest';
import { advancePendulum, newPendulumRun, periodOf, timeToDisplacement, undampedDistance, energyAt, type PendulumSetup } from './pendulum';

const BASE: PendulumSetup = { length: 1, world: 'earth', release: 0.2, damping: 0 };

const runFor = (setup: PendulumSetup, seconds: number) => {
  const run = newPendulumRun();
  run.held = false;
  for (let i = 0; i < seconds * 60; i++) advancePendulum(run, setup, 1 / 60);

  return run;
};

describe('pendulum', () => {
  it('times the same period with and without damping', () => {
    const plain = runFor(BASE, 12).measuredPeriod;
    const damped = runFor({ ...BASE, damping: 0.8 }, 12).measuredPeriod;

    expect(plain).toBeCloseTo(periodOf(BASE), 2);
    expect(damped).toBeCloseTo(plain ?? 0, 2);
  });

  it('travels 4A in one period when undamped', () => {
    const run = runFor(BASE, periodOf(BASE));

    expect(run.distance).toBeCloseTo(4 * 0.2, 2);
  });

  it('matches the closed-form distance when undamped', () => {
    const run = runFor(BASE, 5);
    const w = Math.sqrt(9.81 / 1);

    expect(run.distance).toBeCloseTo(undampedDistance(0.2, w, 5), 1);
  });

  it('keeps total energy constant when undamped', () => {
    const early = energyAt(BASE, 0.3);
    const late = energyAt(BASE, 2.1);

    expect(early.potential + early.kinetic).toBeCloseTo(late.potential + late.kinetic, 6);
  });

  it('takes T/6 to reach half the amplitude', () => {
    expect(timeToDisplacement(0.2, 0.1, Math.sqrt(9.81))).toBeCloseTo(periodOf(BASE) / 6, 6);
  });
});
