import { describe, expect, test } from 'vitest';
import { bohrLayout, electronRadii, energyAtRadii, orbitRadii } from './bohrDrawing';
import { levelEnergy } from './hydrogen';

describe('Bohr atom', () => {
  test('orbits are drawn to scale, r = n squared times r1', () => {
    expect([1, 2, 3, 4].map(orbitRadii)).toEqual([1, 4, 9, 16].map((radii) => expect.closeTo(radii, 9)));
  });

  test.for([1, 2, 3, 4, 5, 6])('the level n = %i sits on the energy-radius curve', (n) => {
    expect(energyAtRadii(orbitRadii(n))).toBeCloseTo(levelEnergy(n), 9);
  });

  test('the electron moves from its old orbit to its new one during a jump', () => {
    const jump = { from: 1, to: 3, seconds: 0 };

    expect(electronRadii(3, jump)).toBeCloseTo(1);
    expect(electronRadii(3, { ...jump, seconds: 0.25 })).toBeCloseTo(5);
    expect(electronRadii(3, { ...jump, seconds: 1 })).toBeCloseTo(9);
    expect(electronRadii(3, undefined)).toBeCloseTo(9);
  });

  test.for([
    { width: 1000, height: 560 },
    { width: 390, height: 600 },
  ])('the outer orbit and the graph fit a $width by $height canvas, with the atom below the graph', ({ width, height }) => {
    const { centreX, centreY, pixelsPerRadius, graphBottom } = bohrLayout(width, height);
    const outer = orbitRadii(4) * pixelsPerRadius;

    expect(centreY - outer).toBeGreaterThan(graphBottom);
    expect(centreY + outer).toBeLessThanOrEqual(height);
    expect(centreX - outer).toBeGreaterThanOrEqual(0);
    expect(centreX + 18 * pixelsPerRadius).toBeLessThanOrEqual(width);
  });
});
