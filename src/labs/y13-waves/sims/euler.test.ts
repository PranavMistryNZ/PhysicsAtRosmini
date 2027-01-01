import { describe, expect, it } from 'vitest';
import { advanceEuler, eulerPoint, eulerSpiral, LENGTH_PER_RADIAN, newEulerRun, THETA_MAX } from './euler';

const rounded = (values: readonly number[]) => values.map((value) => Math.round(value * 1e9) / 1e9 + 0);

describe('eulerPoint', () => {
  it('puts e^(i theta) at cos theta across and sin theta up', () => {
    const [re, im] = eulerPoint(Math.PI / 3, 0);

    expect(re).toBeCloseTo(0.5);
    expect(im).toBeCloseTo(Math.sqrt(3) / 2);
  });

  it('gives e^(i pi) = -1', () => {
    expect(rounded(eulerPoint(Math.PI, 0).slice(0, 2))).toEqual([-1, 0]);
  });

  it('puts a spiral a quarter turn ahead at i e^(i theta): its Im part is the first spiral\'s Re part', () => {
    for (const theta of [0.3, 1.9, 4]) {
      expect(eulerPoint(theta, Math.PI / 2)[1]).toBeCloseTo(eulerPoint(theta, 0)[0]);
    }
  });

  it('moves along the theta axis in step with theta, whatever the phase', () => {
    expect(eulerPoint(2, 0)[2]).toBe(2 * LENGTH_PER_RADIAN);
    expect(eulerPoint(2, Math.PI)[2]).toBe(2 * LENGTH_PER_RADIAN);
  });
});

describe('eulerSpiral', () => {
  it('runs from theta zero to the current theta, staying on the unit circle', () => {
    const spiral = eulerSpiral(3, 0);

    expect(spiral[0]).toEqual(eulerPoint(0, 0));
    expect(spiral.at(-1)).toEqual(eulerPoint(3, 0));
    for (const [re, im] of spiral) expect(Math.hypot(re, im)).toBeCloseTo(1);
  });
});

describe('advanceEuler', () => {
  it('starts again from zero after the last turn shown', () => {
    const run = newEulerRun();
    run.theta = THETA_MAX - 0.01;

    advanceEuler(run, 1);

    expect(run.theta).toBe(0);
  });

  it('holds theta while paused', () => {
    const run = { ...newEulerRun(), playing: false, theta: 1 };

    advanceEuler(run, 1);

    expect(run.theta).toBe(1);
  });
});
