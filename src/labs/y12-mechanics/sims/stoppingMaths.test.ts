import { describe, expect, it } from 'vitest';
import { distanceAt, hitSpeed, stopOf } from './stoppingMaths';

describe('stopping distance equations', () => {
  it('adds thinking and braking distance and ends the journey at the stopping distance', () => {
    const stop = stopOf(50, 0.8, 'dry', 40);

    expect(stop.stopping).toBeCloseTo(stop.thinking + stop.braking);
    expect(distanceAt(stop, stop.totalTime + 1)).toBeCloseTo(stop.stopping);
  });

  it('hits the obstacle when it is closer than the stopping distance, faster on an icy road', () => {
    expect(hitSpeed(stopOf(50, 0.8, 'dry', 40))).toBe(0);
    expect(hitSpeed(stopOf(50, 0.8, 'icy', 40))).toBeGreaterThan(0);
    expect(hitSpeed(stopOf(50, 0.8, 'dry', 5))).toBeCloseTo(50 / 3.6);
  });
});
