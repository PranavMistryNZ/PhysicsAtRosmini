import { describe, expect, it } from 'vitest';
import { addArrows, phaseOf, probabilityOf, sampleHit } from './feynmanMaths';
import { brightness, offsetForFringe, pathDifference, WAVELENGTH_PX } from './pathDifferenceMaths';

const seeded = (seed: number) => {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;

    return state / 4294967296;
  };
};

describe('Feynman arrow sum', () => {
  it('doubles the arrow and gives probability 4 when the paths differ by a whole wavelength', () => {
    expect(probabilityOf(addArrows(phaseOf(100), phaseOf(100 + WAVELENGTH_PX)))).toBeCloseTo(4);
  });

  it('cancels to probability 0 when the paths differ by half a wavelength', () => {
    expect(probabilityOf(addArrows(phaseOf(100), phaseOf(100 + WAVELENGTH_PX / 2)))).toBeCloseTo(0);
  });

  it('matches four times the wave-picture brightness at any point', () => {
    const offset = 37;
    const sum = addArrows(0, phaseOf(pathDifference(offset)));

    expect(probabilityOf(sum)).toBeCloseTo(4 * brightness(pathDifference(offset) / WAVELENGTH_PX));
  });
});

describe('particle hits', () => {
  it('lands far more particles on a bright fringe than on the dark fringe beside it', () => {
    const random = seeded(7);
    const hits = Array.from({ length: 4000 }, () => sampleHit(random));
    const near = (centre: number) => hits.filter((hit) => Math.abs(hit - centre) < 3).length;

    expect(near(offsetForFringe(1))).toBeGreaterThan(10 * near(offsetForFringe(0.5)));
  });
});
