import { describe, expect, it } from 'vitest';
import { DAY_SECONDS, EARTH, formatClock, geostationaryCheck, geostationaryHeight, GRAV, heightOf, keplerGradient, orbitOf, orbitWorking, sliderOf, speedUpOf, type OrbitSetup } from './orbit';

const setupAt = (height: number, patch: Partial<OrbitSetup> = {}): OrbitSetup => ({ slider: sliderOf(height), mass: 1000, isWithSpin: true, isEquatorial: true, ...patch });

describe('orbit physics', () => {
  it('gives v = sqrt(GM/r) and T = 2 pi r / v', () => {
    const { r, v, T } = orbitOf(4e5);

    expect(v).toBeCloseTo(Math.sqrt((GRAV * EARTH.M) / r));
    expect(T).toBeCloseTo((2 * Math.PI * r) / v);
  });

  it('keeps T^2 / r^3 equal to 4 pi^2 / GM at any height', () => {
    const { r, T } = orbitOf(heightOf(0.6));

    expect((T * T) / r ** 3).toBeCloseTo(keplerGradient(), 25);
  });

  it('puts a 24 h orbit about 35 900 km up', () => {
    expect(geostationaryHeight()).toBeGreaterThan(3.57e7);
    expect(geostationaryHeight()).toBeLessThan(3.61e7);
    expect(orbitOf(geostationaryHeight()).T).toBeCloseTo(DAY_SECONDS, 0);
  });

  it('turns a slider position back into the same height', () => {
    expect(heightOf(sliderOf(4e5))).toBeCloseTo(4e5, 0);
  });

  it('needs the equator, 24 h and the same direction to be geostationary', () => {
    const height = geostationaryHeight();

    expect(geostationaryCheck(setupAt(height)).isGeostationary).toBe(true);
    expect(geostationaryCheck(setupAt(height, { isEquatorial: false })).isGeostationary).toBe(false);
    expect(geostationaryCheck(setupAt(height, { isWithSpin: false })).isGeostationary).toBe(false);
    expect(geostationaryCheck(setupAt(4e5)).isPeriodRight).toBe(false);
  });

  it('speeds the animation up by a power of ten', () => {
    expect(speedUpOf(5500)).toBe(1000);
    expect(speedUpOf(5)).toBe(1);
  });

  it('writes an orbit clock', () => {
    expect(formatClock(3 * 3600 + 5 * 60)).toBe('3 h 5 min');
    expect(formatClock(125)).toBe('2 min 5 s');
  });

  it('names how far off the student is in the working', () => {
    const textOf = (setup: OrbitSetup) => orbitWorking(setup).find((step) => step.title === 'Your orbit')?.text ?? '';

    expect(textOf(setupAt(4e5))).toContain('go higher');
    expect(textOf(setupAt(4e8))).toContain('go lower');
    expect(textOf(setupAt(geostationaryHeight()))).toContain('geostationary radius');
    expect(textOf(setupAt(geostationaryHeight(), { isEquatorial: false }))).toContain('inclined');
    expect(textOf(setupAt(geostationaryHeight(), { isWithSpin: false }))).toContain('against the spin');
  });
});
