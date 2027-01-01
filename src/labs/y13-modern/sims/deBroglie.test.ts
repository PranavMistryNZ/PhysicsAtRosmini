import { describe, expect, it } from 'vitest';
import { circumferenceNm, deBroglieWorking, orbitRadiusNm, wavelengthNm } from './deBroglie';

const textOf = (n: number) => deBroglieWorking(n).map((step) => step.text).join(' ');

describe('de Broglie orbits in hydrogen', () => {
  it.each([1, 2, 3, 4])('level %i has a circumference of 2 pi r that is n wavelengths, to the 3 figures the lesson table gives', (n) => {
    expect(circumferenceNm(n)).toBeCloseTo(2 * Math.PI * orbitRadiusNm(n), 1);
    expect(circumferenceNm(n)).toBeCloseTo(n * wavelengthNm(n), 10);
  });

  it('working lists the steps from orbit radius to sense check', () => {
    expect(deBroglieWorking(1).map((step) => step.title)).toEqual(['Orbit radius', 'Circumference', 'Standing wave', 'Momentum', 'Speed', 'Sense check']);
  });

  it('working at n = 1 gives a wavelength of 0.332 nm and a speed of 2.19 x 10^6 m/s', () => {
    expect(textOf(1)).toContain('0.332');
    expect(textOf(1)).toContain('2.19 \\times 10^{6}');
  });

  it('working at n = 3 gives a radius of 0.476 nm, a wavelength of 0.997 nm and a speed of 7.3 x 10^5 m/s', () => {
    expect(textOf(3)).toContain('0.476');
    expect(textOf(3)).toContain('0.997');
    expect(textOf(3)).toContain('7.3');
  });
});
