import { describe, expect, it } from 'vitest';
import { bestAngle, runDrag } from './dragMaths';

describe('air resistance steps', () => {
  it('gives finite values and the ideal parabola when k/m is zero', () => {
    const flight = runDrag(20, 30, 0);

    expect(Number.isFinite(flight.range)).toBe(true);
    expect(flight.range).toBeCloseTo(35.3, 0);
    expect(flight.timeDown).toBeCloseTo(flight.timeUp, 1);
  });

  it('shortens the range and slows the landing with friction', () => {
    const ideal = runDrag(20, 30, 0);
    const real = runDrag(20, 30, 0.02);

    expect(real.range).toBeLessThan(ideal.range);
    expect(real.landingSpeed).toBeLessThan(20);
    expect(real.timeDown).toBeGreaterThan(real.timeUp);
  });

  it('prefers a lower angle than 45 degrees with friction', () => {
    expect(bestAngle(20, 0.02)).toBeLessThan(45);
  });
});
