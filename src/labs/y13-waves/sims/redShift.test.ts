import { describe, expect, it } from 'vitest';
import { LIGHT_SPEED, fractionFromShift, frequencyOf, observedWavelength, shiftKindOf } from './redShift';

describe('red shift of a spectral line', () => {
  it('lengthens the wavelength when the source moves away', () => {
    expect(observedWavelength(656, 0.1)).toBeCloseTo(721.6);
    expect(shiftKindOf(0.1)).toBe('red');
  });

  it('shortens the wavelength when the source moves towards us', () => {
    expect(observedWavelength(656, -0.1)).toBeCloseTo(590.4);
    expect(shiftKindOf(-0.1)).toBe('blue');
  });

  it('leaves the line where it is for a source at rest', () => {
    expect(observedWavelength(486, 0)).toBe(486);
    expect(shiftKindOf(0)).toBe('none');
  });

  it('gives a lower frequency for a longer wavelength because the light speed is fixed', () => {
    expect(frequencyOf(721.6)).toBeLessThan(frequencyOf(656));
    expect(frequencyOf(500) * 500e-9).toBeCloseTo(LIGHT_SPEED);
  });

  it('recovers the speed fraction from the shifted wavelength', () => {
    expect(fractionFromShift(656, observedWavelength(656, 0.05))).toBeCloseTo(0.05);
  });
});
