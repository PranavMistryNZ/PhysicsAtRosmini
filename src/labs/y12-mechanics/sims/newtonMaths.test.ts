import { describe, expect, it } from 'vitest';
import { accelerationOf, advanceBox, forcesOn, graphScales, PUSH_SECONDS, pushAt, runPhases } from './newtonMaths';

describe('Newton second law equations', () => {
  it('holds the box still while the push is below the friction limit', () => {
    expect(forcesOn(4, 5, 'carpet', 0).net).toBe(0);
    expect(accelerationOf(4, 5, 'carpet', 0)).toBe(0);
    expect(advanceBox(4, 5, 'carpet', 0, 0, 0.5)).toEqual({ speed: 0, distance: 0 });
  });

  it('accelerates at net force over mass once the push beats friction', () => {
    const { net } = forcesOn(4, 30, 'wood', 0);

    expect(net).toBeCloseTo(30 - 0.25 * 4 * 9.8);
    expect(accelerationOf(4, 30, 'wood', 0)).toBeCloseTo(net / 4);
    expect(Number.isFinite(advanceBox(4, 30, 'wood', 0, 0, 0.1).distance)).toBe(true);
  });

  it('slows the box at mu g once the push stops, and stops it at the predicted time', () => {
    const phases = runPhases(4, 30, 'wood');
    const stepsPerSecond = 100;
    const speedAt = (seconds: number) => {
      let state = { speed: 0, distance: 0 };
      for (let i = 0; i < Math.round(seconds * stepsPerSecond); i++) state = advanceBox(4, pushAt(30, i / stepsPerSecond), 'wood', state.speed, state.distance, 1 / stepsPerSecond);

      return state.speed;
    };

    expect(phases.slowingDown).toBeCloseTo(-0.25 * 9.8);
    expect(speedAt(PUSH_SECONDS)).toBeCloseTo(phases.topSpeed, 5);
    expect(speedAt(phases.stopTime - 0.5)).toBeGreaterThan(0);
    expect(speedAt(phases.stopTime + 0.05)).toBe(0);
  });
});

describe('Newton graph scales', () => {
  it('fit the whole run from the start, so the v-t line never changes slope as it is drawn', () => {
    const { topSpeed, speedingUp, slowingDown } = runPhases(4, 80, 'ice');
    const { speed, acceleration } = graphScales(4, 80, 'ice');

    expect(speed.max).toBeGreaterThanOrEqual(topSpeed);
    expect(acceleration.max).toBeGreaterThanOrEqual(speedingUp);
    expect(acceleration.min).toBeLessThanOrEqual(slowingDown);
  });

  it('keep a readable speed axis when the box never moves', () => {
    expect(graphScales(4, 5, 'carpet').speed.max).toBeGreaterThan(0);
  });
});
