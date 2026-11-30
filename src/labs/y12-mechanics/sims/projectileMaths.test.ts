import { describe, expect, it } from 'vitest';
import { launchOf, markerTimes, predictionError } from './projectileMaths';

describe('projectile equations', () => {
  it('gives finite values and a symmetrical flight from ground level', () => {
    const launch = launchOf(40, 20, 0);

    expect(Number.isFinite(launch.range)).toBe(true);
    expect(launch.flight).toBeCloseTo(2 * launch.apexTime);
    expect(launch.landingSpeed).toBeCloseTo(20);
  });

  it('takes longer to come down than go up from a height', () => {
    const launch = launchOf(40, 20, 10);

    expect(launch.flight - launch.apexTime).toBeGreaterThan(launch.apexTime);
    expect(markerTimes(launch)).toHaveLength(9);
  });

  it('measures a prediction as a percentage of the range', () => {
    expect(predictionError(105, 100)).toBeCloseTo(5);
  });
});
