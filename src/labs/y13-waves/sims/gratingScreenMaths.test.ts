import { describe, expect, test } from 'vitest';
import { gratingSpacing } from './gratingMaths';
import { completeSpectra, flatScreenPosition, screenCount, smallAngleErrorPercent, smallAnglePosition, spectraOverlap } from './gratingScreenMaths';

describe('grating screen maths', () => {
  test('order count rounds down, never up', () => {
    const { maxOrder, spots } = screenCount(gratingSpacing(300), 500);

    expect(maxOrder).toBe(6);
    expect(spots).toBe(13);
  });

  test('an order exactly at 90 degrees is allowed but never reaches a screen', () => {
    const count = screenCount(gratingSpacing(500), 500);

    expect(count.maxOrder).toBe(4);
    expect(count.isMaxOrderAtNinety).toBe(true);
    expect(count.spots).toBe(7);
  });

  test('a grating finer than the wavelength has only the central spot', () => {
    expect(screenCount(gratingSpacing(1500), 700).spots).toBe(1);
  });

  test('small-angle estimate matches tan at small angles and falls short at large ones', () => {
    const spacing = gratingSpacing(100);

    expect(smallAngleErrorPercent(1, spacing, 500, 1)).toBeLessThan(0.2);
    expect(smallAngleErrorPercent(1, gratingSpacing(1000), 700, 1)).toBeGreaterThan(25);
    expect(smallAnglePosition(1, spacing, 500, 1)).toBeCloseTo(0.05, 6);
    expect(flatScreenPosition(1, Math.PI / 4)).toBeCloseTo(1, 9);
  });

  test('complete white-light spectra on each side are floor of d over 700 nm', () => {
    expect(completeSpectra(gratingSpacing(500))).toBe(2);
    expect(completeSpectra(gratingSpacing(300))).toBe(4);
  });

  test('orders overlap only once the third violet exists', () => {
    expect(spectraOverlap(gratingSpacing(1000))).toBe(false);
    expect(spectraOverlap(gratingSpacing(300))).toBe(true);
  });
});
