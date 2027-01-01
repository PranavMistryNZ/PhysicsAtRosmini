import { describe, expect, it } from 'vitest';
import { cross, screenOffset, SLAP_DIRECTIONS } from './slapRule';

const { fingers, thumb, palm } = SLAP_DIRECTIONS;

describe('right-hand slap rule directions', () => {
  it('has the force equal to thumb (positive charge movement) cross fingers (B)', () => {
    const [x, y, z] = cross(thumb, fingers);

    expect([x, y, z]).toEqual(palm.map((component) => expect.closeTo(component)));
  });

  it('points the force out of the page, towards the viewer', () => {
    expect(palm[2]).toBe(1);
  });

  it('draws the thumb mostly up the page and the fingers mostly to the left', () => {
    const [thumbX, thumbY] = screenOffset(thumb, 1);
    const [fingersX, fingersY] = screenOffset(fingers, 1);

    expect(-thumbY).toBeGreaterThan(Math.abs(thumbX));
    expect(-fingersX).toBeGreaterThan(Math.abs(fingersY));
  });

  it('draws the force down and to the left', () => {
    const [x, y] = screenOffset(palm, 1);

    expect(x).toBeLessThan(0);
    expect(y).toBeGreaterThan(0);
  });
});
