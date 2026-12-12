import { describe, expect, test } from 'vitest';
import { gratingSpacing } from './gratingMaths';
import { completeSpectra, flatScreenPosition, flatScreenSpots, gratingScreenWorking, screenCount, smallAngleErrorPercent, smallAnglePosition, spectraOverlap } from './gratingScreenMaths';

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

  test('a flat screen catches fewer spots than exist once high orders pass its edge', () => {
    const spacing = gratingSpacing(500);

    expect(screenCount(spacing, 600).spots).toBe(7);
    expect(flatScreenSpots(spacing, 600, 0.8, 1)).toBe(5);
    expect(flatScreenSpots(spacing, 600, 0.3, 1)).toBe(7);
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

  describe('exam working', () => {
    const base = { linesPerMm: 500, nm: 600, distance: 0.8, isFlat: true, isWhite: false, halfWidth: 1 };

    test('flat screen working gives spacing, orders, angle, position and the small-angle warning', () => {
      const steps = gratingScreenWorking(base);

      expect(steps.map((step) => step.title)).toEqual(['Slit spacing', 'Highest order', 'Spots that exist', 'First-order angle', 'Position on a flat screen', 'Spots on this screen', 'Small-angle estimate', 'Sense check']);
      expect(steps[0]?.text).toContain('2.00 \\times 10^{-6}');
      expect(steps[1]?.text).toContain('= 3$');
      expect(steps[2]?.text).toContain('= 7$');
      expect(steps[3]?.text).toContain('17.5');
      expect(steps[5]?.text).toContain('**5** of the 7');
    });

    test('an order exactly at 90 degrees is explained as never reaching the screen', () => {
      const steps = gratingScreenWorking({ ...base, nm: 500 });

      expect(steps[1]?.text).toContain('exactly $90^\\circ$');
    });

    test('a curved screen uses arc length instead of tan', () => {
      const titles = gratingScreenWorking({ ...base, isFlat: false }).map((step) => step.title);

      expect(titles).toContain('Position on a curved screen');
      expect(titles).not.toContain('Position on a flat screen');
    });

    test('white light counts complete spectra with floor of d over 700 nm and says orders overlap', () => {
      const steps = gratingScreenWorking({ ...base, linesPerMm: 300, isWhite: true });

      expect(steps.map((step) => step.title)).toEqual(['Slit spacing', 'Complete spectra', 'Why orders overlap', 'Sense check']);
      expect(steps[1]?.text).toContain('= 4$');
      expect(steps[2]?.text).toContain('the spectra overlap');
    });
  });
});
