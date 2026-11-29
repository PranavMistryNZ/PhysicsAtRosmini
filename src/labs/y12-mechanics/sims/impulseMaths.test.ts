import { describe, expect, it } from 'vitest';
import { impact } from './impulseMaths';

describe('impact equations', () => {
  it('gives finite values and a peak of pi/2 times the average force', () => {
    const result = impact(70, 15, 0.15, 'stop');

    expect(result.dp).toBe(1050);
    expect(result.average).toBeCloseTo(7000);
    expect(result.peak).toBeCloseTo((Math.PI / 2) * 7000);
    expect(Number.isFinite(result.forceAt(0.075))).toBe(true);
  });

  it('needs a bigger change in momentum to bounce back', () => {
    expect(impact(70, 15, 0.15, 'bounce').dp).toBeGreaterThan(impact(70, 15, 0.15, 'stop').dp);
  });
});
