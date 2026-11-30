import { describe, expect, it } from 'vitest';
import { extensionOf, gradientThroughOrigin, hookeVerdict, meterForce, newSpringConstant, rulerReading, torqueReading } from './practicalsMaths';

const middle = () => 0.5;

describe('practicals equations', () => {
  it('reads the spring constant back from readings on the straight part', () => {
    const readings = [0.1, 0.2, 0.3].map((kg) => ({ x: extensionOf(kg * 9.8, 25), y: kg * 9.8, isUsed: true }));

    expect(gradientThroughOrigin(readings, 3)).toBeCloseTo(25);
    expect(gradientThroughOrigin(readings.slice(0, 2), 3)).toBeNull();
  });

  it('stretches faster than proportional past the limit', () => {
    expect(extensionOf(9, 16)).toBeGreaterThan(9 / 16);
    expect(Number.isFinite(rulerReading(0.5, 16, middle))).toBe(true);
  });

  it('picks a different spring and accepts answers within 6 percent', () => {
    expect(newSpringConstant(25)).not.toBe(25);
    expect(hookeVerdict(26, 25).isClose).toBe(true);
    expect(hookeVerdict(30, 25).isClose).toBe(false);
  });

  it('halves the force meter reading when the distance doubles', () => {
    expect(meterForce(200, 0.4) / meterForce(200, 0.8)).toBeCloseTo(2);
    expect(Number.isFinite(torqueReading(200, 0.5, middle))).toBe(true);
  });
});
