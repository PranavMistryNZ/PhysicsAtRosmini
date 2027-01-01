import { describe, expect, it } from 'vitest';
import { angleOnLoop, sceneOf, spotAt } from './LoopSim.scene';

const P = { h: 12, r: 4, m: 400 };
const SCENE = sceneOf(800, 400, P);

describe('loop scene', () => {
  it.each([0.4, Math.PI / 2, Math.PI, 1.5 * Math.PI, 5.9])('finds the angle %s again from where the car is drawn on the loop', (theta) => {
    const { x, y } = spotAt(SCENE, P, theta * P.r);

    expect(angleOnLoop(SCENE, x, y)).toBeCloseTo(theta, 6);
  });
});
