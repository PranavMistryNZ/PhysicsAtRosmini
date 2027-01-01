import { describe, expect, it } from 'vitest';
import { LIMIT_PRESETS } from './limits';

const curveAt = (id: string, x: number, curveIndex = 0) => {
  const curve = LIMIT_PRESETS.find((preset) => preset.id === id)?.curves[curveIndex];
  if (!curve) throw new Error(`no curve ${curveIndex} for preset ${id}`);

  return curve.at(x);
};

describe('limit presets', () => {
  it('power in the load peaks at R = r and vanishes at both ends', () => {
    expect(curveAt('power', 1)).toBeCloseTo(0.25, 10);
    expect(curveAt('power', 1)).toBeGreaterThan(curveAt('power', 0.5));
    expect(curveAt('power', 1)).toBeGreaterThan(curveAt('power', 2));
    expect(curveAt('power', 1e-6)).toBeCloseTo(0, 5);
    expect(curveAt('power', 1e6)).toBeCloseTo(0, 5);
  });

  it('a source approaching the wave speed raises the frequency without limit', () => {
    expect(curveAt('doppler-source', 0)).toBe(1);
    expect(curveAt('doppler-source', 0.5)).toBeCloseTo(2, 10);
    expect(curveAt('doppler-source', 0.999999)).toBeGreaterThan(1e5);
  });

  it('an observer approaching at the wave speed hears twice the frequency', () => {
    expect(curveAt('doppler-observer', 0)).toBe(1);
    expect(curveAt('doppler-observer', 0.5)).toBeCloseTo(1.5, 10);
    expect(curveAt('doppler-observer', 1)).toBeCloseTo(2, 10);
  });

  it('rolling speed is the sliding speed with no spin and falls towards zero', () => {
    expect(curveAt('rolling', 0)).toBe(1);
    expect(curveAt('rolling', 0.4)).toBeCloseTo(1 / Math.sqrt(1.4), 10);
    expect(curveAt('rolling', 1e8)).toBeCloseTo(0, 3);
  });

  it('equal masses swap velocities and a heavy projectile sends the target off at twice u', () => {
    expect(curveAt('collision', 1, 0)).toBeCloseTo(0, 10);
    expect(curveAt('collision', 1, 1)).toBeCloseTo(1, 10);
    expect(curveAt('collision', 1e-9, 0)).toBeCloseTo(-1, 6);
    expect(curveAt('collision', 1e-9, 1)).toBeCloseTo(0, 6);
    expect(curveAt('collision', 1e9, 0)).toBeCloseTo(1, 6);
    expect(curveAt('collision', 1e9, 1)).toBeCloseTo(2, 6);
  });

  it('an open pipe matches the simple formula when thin and falls as it widens', () => {
    expect(curveAt('pipe', 0)).toBe(1);
    expect(curveAt('pipe', 1)).toBeCloseTo(1 / 2.2, 10);
    expect(curveAt('pipe', 1e8)).toBeCloseTo(0, 6);
  });

  it('every preset has a log-safe range and a valid answer', () => {
    LIMIT_PRESETS.forEach(({ xMin, xMax, guesses, answerIndex }) => {
      expect(xMin).toBeGreaterThan(0);
      expect(xMax).toBeGreaterThan(xMin);
      expect(guesses[answerIndex]).toBeDefined();
    });
  });
});
