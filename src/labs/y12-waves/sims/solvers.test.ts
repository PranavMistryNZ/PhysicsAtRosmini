import { describe, expect, test } from 'vitest';
import { snellSteps } from './SnellSolver';
import { waveSteps } from './WaveSolver';

describe('snellSteps', () => {
  test('light from air at 30 degrees into glass of n = 1.50 refracts to 19.5 degrees, towards the normal', () => {
    const steps = snellSteps([1, 30, 1.5]);

    expect(steps).toHaveLength(3);
    expect(steps?.[2]?.tex).toContain('19.5');
    expect(steps?.[2]?.title).toContain('towards');
  });

  test('glass to air beyond the critical angle reports total internal reflection and the 41.8 degree critical angle', () => {
    const steps = snellSteps([1.5, 50, 1]);

    expect(steps?.[2]?.title).toContain('total internal reflection');
    expect(steps?.[3]?.tex).toContain('41.8');
  });

  test('a 90 degree angle of incidence cannot be solved', () => {
    expect(snellSteps([1, 90, 1.5])).toBeUndefined();
  });
});

describe('waveSteps', () => {
  test('4 Hz waves 0.5 m long travel at 2 m/s, and at 1.2 m/s their wavelength falls to 0.3 m', () => {
    const steps = waveSteps([4, 0.5, 1.2]);

    expect(steps?.[0]?.tex).toContain('= 2');
    expect(steps?.[3]?.tex).toContain('= 0.3');
    expect(steps?.[3]?.title).toContain('shorter');
  });

  test('a blank new speed stops after the speed and period', () => {
    expect(waveSteps([4, 0.5, Number.NaN])).toHaveLength(2);
  });

  test('a zero frequency cannot be solved', () => {
    expect(waveSteps([0, 0.5, 1.2])).toBeUndefined();
  });
});
