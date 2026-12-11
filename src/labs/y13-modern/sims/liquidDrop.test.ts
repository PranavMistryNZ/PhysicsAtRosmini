import { describe, expect, it } from 'vitest';
import { bindingPerNucleonUpTo, stableZ, type DropStage } from './liquidDrop';

describe('liquid drop model', () => {
  it.each([4, 56, 238])('gives the volume term alone as 15.75 MeV per nucleon for A = %i', (a) => {
    expect(bindingPerNucleonUpTo(a, Math.round(a / 2), 'volume')).toBeCloseTo(15.75, 10);
  });

  it('puts iron-56 and uranium-238 near their measured values with every term', () => {
    expect(Math.abs(bindingPerNucleonUpTo(56, 26, 'asymmetry') - 8.79)).toBeLessThan(0.1);
    expect(Math.abs(bindingPerNucleonUpTo(238, 92, 'asymmetry') - 7.57)).toBeLessThan(0.1);
  });

  it.each([
    [56, 26],
    [238, 92],
  ])('lowers the binding energy with each added term for A = %i, Z = %i', (a, z) => {
    const at = (stage: DropStage) => bindingPerNucleonUpTo(a, z, stage);

    expect(at('surface')).toBeLessThan(at('volume'));
    expect(at('coulomb')).toBeLessThan(at('surface'));
    expect(at('asymmetry')).toBeLessThanOrEqual(at('coulomb'));
  });

  it('puts helium-4 at least 1 MeV per nucleon below its measured value', () => {
    expect(7.07 - bindingPerNucleonUpTo(4, 2, 'asymmetry')).toBeGreaterThanOrEqual(1);
  });

  it('gives the stable proton number near the known values', () => {
    expect(stableZ(56)).toBeGreaterThan(25);
    expect(stableZ(56)).toBeLessThan(27);
    expect(stableZ(238)).toBeGreaterThan(91);
    expect(stableZ(238)).toBeLessThan(94);
  });
});
