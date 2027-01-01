import { describe, expect, it } from 'vitest';
import { CROWN_GLASS_INDEX, disperse, indexFor, RED, SPECTRUM, VIOLET } from './dispersion';
import { LENS_KINDS, MIRROR_KINDS, benchEquation, benchImage, benchRays, benchVerdict } from './imageFormation';
import { MAX_LENGTH_M, MIN_LENGTH_M, harmonic, standingShare } from './standing';
import { MATERIALS, refract, refractionEquation } from './snell';

describe('optical bench', () => {
  it.each([4, 15, 40, 80])('gives finite or infinite-at-focus images for every kind at distance %i', (objectDistance) => {
    [...MIRROR_KINDS, ...LENS_KINDS].forEach((kind) => {
      [6, 15, 30].forEach((focalLength) => {
        const controls = { objectDistance, focalLength, objectHeight: 8 };
        const image = benchImage(kind, controls);

        expect(image.atFocus || Number.isFinite(image.imageDistance)).toBe(true);
        expect(benchVerdict(kind, image).text).not.toBe('');
        expect(benchEquation(controls, image)).not.toContain('NaN');
        benchRays(controls, image).forEach(({ yAtElement, slope }) => expect(Number.isFinite(yAtElement + slope)).toBe(true));
      });
    });
  });

  it('puts the object at F exactly with no image', () => {
    const [concave] = MIRROR_KINDS;
    if (!concave) throw new Error('no mirror kind');

    expect(benchImage(concave, { objectDistance: 15, focalLength: 15, objectHeight: 8 }).atFocus).toBe(true);
  });
});

describe('Snell lab', () => {
  it('bends towards the normal into glass and reflects totally past the critical angle', () => {
    expect(refract(1, 1.5, 40).refraction).toBeCloseTo(25.4, 1);
    expect(refract(1.5, 1, 60).isTotalInternal).toBe(true);
    expect(refract(1.5, 1, 41).critical).toBeCloseTo(41.8, 1);
  });

  it('stays finite at both ends of the angle slider for every pair of materials', () => {
    MATERIALS.forEach((top) =>
      MATERIALS.forEach((bottom) =>
        [0, 89].forEach((angle) => expect(refractionEquation(refract(top.index, bottom.index, angle))).not.toContain('NaN')),
      ),
    );
  });
});

describe('dispersion', () => {
  it('bends violet more than red across the slider range', () => {
    [10, 45, 70].forEach((angle) => {
      const { paths } = disperse(angle);
      const red = paths.find(({ colour }) => colour.name === 'red')?.deviation;
      const violet = paths.find(({ colour }) => colour.name === 'violet')?.deviation;

      expect(paths).toHaveLength(SPECTRUM.length);
      if (red !== undefined && violet !== undefined) expect(violet).toBeGreaterThan(red);
    });
  });

  it('uses the chosen index for green light and spreads the colours more in a higher-index glass', () => {
    const spread = (greenIndex: number) => indexFor(VIOLET, greenIndex) - indexFor(RED, greenIndex);

    const green = { ...RED, index: CROWN_GLASS_INDEX };

    expect(indexFor(green, 1.7)).toBeCloseTo(1.7, 9);
    expect(spread(1.8)).toBeGreaterThan(spread(1.52));
  });

  it('measures the angles shown on the prism from the normals, so they obey Snell at both faces', () => {
    const APEX_DEG = 60;
    const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
    const incidence = 45;

    disperse(incidence).paths.forEach(({ colour, angles }) => {
      const { refraction, exitIncidence, emergence = Number.NaN } = angles;

      expect(Math.sin(toRadians(incidence))).toBeCloseTo(colour.index * Math.sin(toRadians(refraction)), 9);
      expect(refraction + exitIncidence).toBeCloseTo(APEX_DEG, 9);
      expect(colour.index * Math.sin(toRadians(exitIncidence))).toBeCloseTo(Math.sin(toRadians(emergence)), 9);
    });
  });
});

describe('standing waves', () => {
  it('has a finite frequency and displacement at the length limits', () => {
    [MIN_LENGTH_M, MAX_LENGTH_M].forEach((length) => {
      expect(Number.isFinite(harmonic(5, length).frequency)).toBe(true);
      expect(Number.isFinite(standingShare(5, length, length / 2, 1.3))).toBe(true);
    });
  });
});
