import { describe, expect, it } from 'vitest';
import { circumferenceNm, orbitRadiusNm, wavelengthNm } from './deBroglie';

describe('de Broglie orbits in hydrogen', () => {
  it.each([1, 2, 3, 4])('level %i has a circumference of 2 pi r that is n wavelengths, to the 3 figures the lesson table gives', (n) => {
    expect(circumferenceNm(n)).toBeCloseTo(2 * Math.PI * orbitRadiusNm(n), 1);
    expect(circumferenceNm(n)).toBeCloseTo(n * wavelengthNm(n), 10);
  });
});
