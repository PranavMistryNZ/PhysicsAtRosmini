import { describe, expect, it } from 'vitest';
import { aimOrbit, dragOrbit, easeOrbit, makeCamera, nearestView, towardViewer, type Orbit, type SceneBox } from './orbitScene';

const BOX: SceneBox = [-1, 1, -1, 1, -3, 3];
const END_ON = { yaw: 0, pitch: 0 };
const SIDE_ON = { yaw: Math.PI / 2, pitch: 0 };
const FROM_ABOVE = { yaw: Math.PI / 2, pitch: Math.PI / 2 };

const orbitAt = (yaw: number, pitch: number): Orbit => ({ yaw, pitch, goalYaw: undefined, goalPitch: undefined });

describe('makeCamera', () => {
  it('looks straight down the z axis end on, so depth does not move a point', () => {
    const camera = makeCamera(END_ON, 800, 600, BOX);

    expect(camera.project(0.5, 0.2, -3)).toEqual(camera.project(0.5, 0.2, 3));
  });

  it('shows y against z side on, so x does not move a point', () => {
    const [nearX, nearY] = makeCamera(SIDE_ON, 800, 600, BOX).project(-1, 0.4, 1);
    const [farX, farY] = makeCamera(SIDE_ON, 800, 600, BOX).project(1, 0.4, 1);

    expect(nearX).toBeCloseTo(farX);
    expect(nearY).toBeCloseTo(farY);
  });

  it('shows x against z from above, so y does not move a point', () => {
    const camera = makeCamera(FROM_ABOVE, 800, 600, BOX);
    const [lowX, lowY] = camera.project(0.3, -1, 2);
    const [highX, highY] = camera.project(0.3, 1, 2);

    expect(lowX).toBeCloseTo(highX);
    expect(lowY).toBeCloseTo(highY);
  });

  it('draws positive y upwards on the canvas', () => {
    const camera = makeCamera(END_ON, 800, 600, BOX);

    expect(camera.project(0, 1, 0)[1]).toBeLessThan(camera.project(0, -1, 0)[1]);
  });

  it('keeps every corner of the box inside the canvas', () => {
    const camera = makeCamera({ yaw: 0.85, pitch: 0.36 }, 800, 600, BOX);
    const corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-3, 3].map((z) => camera.project(x, y, z))));

    for (const [x, y] of corners) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(800);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(600);
    }
  });
});

describe('towardViewer', () => {
  it('points along +z end on and along +y from above', () => {
    expect(towardViewer(END_ON).map((part) => Math.round(part * 1e9) / 1e9)).toEqual([-0, 0, 1]);
    expect(towardViewer(FROM_ABOVE)[1]).toBeCloseTo(1);
  });
});

describe('orbit camera', () => {
  it('eases to the view it is aimed at, then stops easing', () => {
    const orbit = orbitAt(0, 0);
    aimOrbit(orbit, SIDE_ON);

    for (let step = 0; step < 200; step++) easeOrbit(orbit);

    expect(orbit).toEqual({ ...SIDE_ON, goalYaw: undefined, goalPitch: undefined });
  });

  it('stops easing and keeps pitch within straight up or down while dragged', () => {
    const orbit = orbitAt(0, 0);
    aimOrbit(orbit, SIDE_ON);

    dragOrbit(orbit, 0, 10_000);

    expect(orbit.pitch).toBe(Math.PI / 2);
    expect(orbit.goalYaw).toBeUndefined();
  });

  it('snaps to the nearest preset view only when close enough', () => {
    const views = { end: END_ON, side: SIDE_ON };

    expect(nearestView({ yaw: 1.5, pitch: 0.1 }, views, 0.35)).toBe('side');
    expect(nearestView({ yaw: 0.8, pitch: 0 }, views, 0.35)).toBeUndefined();
  });
});
