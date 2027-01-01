import { describe, expect, it } from 'vitest';
import { groundPoint, latLonOf, project, ringPxOf, sliderOfRing, visibleOutlines, type GlobeView, type Vec3 } from './globe';

/** Looks from -y, so x is across the screen and the limb is the circle y = 0. */
const VIEW: GlobeView = { yaw: 0, pitch: 0 };
const INCLINATION_DEGREES = 55;
const CAP_RADIUS = 0.5;
const CAP_POINTS = 120;

/** Waves on a wiggly coast, so it crosses the edge of the disc back and forth. */
const WIGGLE_WAVES = 40;

/** A ring of land CAP_RADIUS radians round a centre on the x axis or the y axis, anticlockwise from outside, as LAND_RINGS stores it. */
const capAround = (centre: Vec3, wiggle = 0) => {
  const [cx, cy] = centre;
  const across: Vec3 = cx ? [0, 1, 0] : [1, 0, 0];
  const ring = new Float32Array(3 * CAP_POINTS);
  for (let i = 0; i < CAP_POINTS; i++) {
    const phi = (i / CAP_POINTS) * 2 * Math.PI;
    const c = Math.cos(CAP_RADIUS);
    const acrossShare = Math.sin(CAP_RADIUS) * Math.cos(phi) + wiggle * Math.sin(WIGGLE_WAVES * phi);
    ring.set([c * cx + acrossShare * across[0], c * cy + acrossShare * across[1], Math.sin(CAP_RADIUS) * Math.sin(phi)], 3 * i);
  }

  return ring;
};

const expectOnNearEdge = (outlines: readonly { x: number; y: number }[][]) => {
  for (const { x, y } of outlines.flat()) {
    expect(x).toBeGreaterThanOrEqual(Math.cos(CAP_RADIUS) - 0.05);
    expect(Math.hypot(x, y)).toBeLessThanOrEqual(1 + 1e-6);
  }
};

describe('globe', () => {
  it('shows a surface point on the near side and hides one on the far side', () => {
    expect(project([0, -1, 0], 0, VIEW).isFront).toBe(true);
    expect(project([0, 1, 0], 0, VIEW).isFront).toBe(false);
  });

  it('shows a satellite beyond the far side when it is outside the disc', () => {
    expect(project([0, 2, 0], 0, VIEW).isFront).toBe(false);
    expect(project([1.5, 2, 0], 0, VIEW).isFront).toBe(true);
  });

  it('puts the ground point of an equatorial orbit on latitude 0', () => {
    for (let u = 0; u < 7; u += 0.5) expect(latLonOf(groundPoint(1.1, u, 0, 0.3)).lat).toBeCloseTo(0);
  });

  it('keeps the ground latitude of an inclined orbit within the inclination', () => {
    const inclination = (INCLINATION_DEGREES * Math.PI) / 180;
    for (let u = 0; u < 7; u += 0.1) expect(Math.abs(latLonOf(groundPoint(1.1, u, inclination, 0)).lat)).toBeLessThanOrEqual(INCLINATION_DEGREES + 1e-9);
  });

  it('runs the outline of land that goes round the back along the near edge of the disc, not across the sea', () => {
    const outlines = visibleOutlines(capAround([1, 0, 0]), 0, VIEW);

    expect(outlines).toHaveLength(1);
    expectOnNearEdge(outlines);
  });

  it('keeps a coast that wiggles back and forth over the edge of the disc from wrapping round the whole disc', () => {
    const outlines = visibleOutlines(capAround([1, 0, 0], 0.02), 0, VIEW);

    expect(outlines.length).toBeGreaterThan(0);
    expectOnNearEdge(outlines);
  });

  it('leaves out land wholly on the far side', () => {
    expect(visibleOutlines(capAround([0, 1, 0]), 0, VIEW)).toEqual([]);
  });

  it('gives back the slider that made the ring radius', () => {
    for (const slider of [0, 0.18, 0.5, 1]) expect(sliderOfRing(150, ringPxOf(150, slider))).toBeCloseTo(slider);
  });

  it('clamps a ring dragged beyond the lane or inside the minimum to the slider range', () => {
    expect(sliderOfRing(150, 400)).toBe(1);
    expect(sliderOfRing(150, 10)).toBe(0);
  });

  it('keeps the ground point fixed when the satellite keeps pace with the Earth', () => {
    const first = groundPoint(6.6, 0.4, 0, 0.2);
    const later = groundPoint(6.6, 0.4 + 2.5, 0, 0.2 + 2.5);

    expect(later[0]).toBeCloseTo(first[0]);
    expect(later[1]).toBeCloseTo(first[1]);
    expect(later[2]).toBeCloseTo(first[2]);
  });
});
