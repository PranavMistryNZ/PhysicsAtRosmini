import { describe, expect, it } from 'vitest';
import { IONISED, levelEnergy, seriesOf, transitionWavelengthNm } from './hydrogen';

describe('hydrogen levels', () => {
  it('has the ground state at -13.6 eV and ionisation at 0', () => {
    expect(levelEnergy(1)).toBe(-13.6);
    expect(levelEnergy(IONISED)).toBe(0);
  });

  it('gives the Lyman alpha and Balmer alpha wavelengths', () => {
    expect(transitionWavelengthNm(2, 1)).toBeCloseTo(121.6, 1);
    expect(transitionWavelengthNm(3, 2)).toBeCloseTo(656.3, 1);
  });

  it('gives the same wavelength going up as coming down', () => {
    expect(transitionWavelengthNm(1, 3)).toBe(transitionWavelengthNm(3, 1));
  });

  it('gives the series limit when the electron is ionised', () => {
    expect(transitionWavelengthNm(IONISED, 2)).toBeCloseTo(364.6, 1);
  });

  it('puts only Balmer lines across the visible range', () => {
    expect(seriesOf(2).band).toBeUndefined();
    expect(seriesOf(1).band).toBe('ultraviolet');
    expect(seriesOf(3).band).toBe('infrared');
  });
});
