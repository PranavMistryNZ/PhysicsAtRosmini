import { describe, expect, it } from 'vitest';
import { launchOf, markerTimes, predictionError, TARGET_TOLERANCE, targetCall } from './projectileMaths';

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

  it('finds the height at the target distance from t = x / vx', () => {
    const launch = launchOf(45, 20, 0);
    const call = targetCall(launch, 20, 5);

    expect(call.time).toBeCloseTo(20 / launch.vx);
    expect(call.height).toBeCloseTo(launch.vy * call.time - 4.9 * call.time ** 2);
  });

  it('calls a ball above the target over, below it under, and within the band a hit', () => {
    const launch = launchOf(45, 20, 0);
    const { height } = targetCall(launch, 20, 0);

    expect(targetCall(launch, 20, height - 1).kind).toBe('over');
    expect(targetCall(launch, 20, height + 1).kind).toBe('under');
    expect(targetCall(launch, 20, height + TARGET_TOLERANCE / 2).kind).toBe('hit');
  });

  it('calls a target beyond the range short because the ball lands first', () => {
    const launch = launchOf(45, 20, 0);

    expect(targetCall(launch, launch.range + 5, 1).kind).toBe('short');
  });

  it('measures a prediction as a percentage of the range', () => {
    expect(predictionError(105, 100)).toBeCloseTo(5);
  });
});
