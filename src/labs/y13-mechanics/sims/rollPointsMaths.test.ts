import { describe, expect, it } from 'vitest';
import { pointPosition, pointVelocity, speedOf } from './rollPointsMaths';

const SPEED = 2;
const RADIUS = 0.4;

describe('rolling wheel point speeds', () => {
  it('leaves the contact point at rest', () => {
    const [vx, vy] = pointVelocity(SPEED, RADIUS, RADIUS, 0);

    expect(vx).toBeCloseTo(0);
    expect(vy).toBeCloseTo(0);
  });

  it('moves the top point at twice the centre speed', () => {
    expect(speedOf(pointVelocity(SPEED, RADIUS, RADIUS, Math.PI))).toBeCloseTo(2 * SPEED);
  });

  it('moves the centre at the rolling speed', () => {
    expect(speedOf(pointVelocity(SPEED, RADIUS, 0, 1.3))).toBeCloseTo(SPEED);
  });

  it('moves a point at omega times its distance from the contact point', () => {
    const [rho, theta] = [0.25, 1.1];
    const [x, y] = pointPosition(RADIUS, rho, theta);
    const distance = Math.hypot(x - RADIUS * theta, y);

    expect(speedOf(pointVelocity(SPEED, RADIUS, rho, theta))).toBeCloseTo((SPEED / RADIUS) * distance);
  });

  it('puts a rim point back on the ground after one turn', () => {
    const [x, y] = pointPosition(RADIUS, RADIUS, 2 * Math.PI);

    expect(x).toBeCloseTo(2 * Math.PI * RADIUS);
    expect(y).toBeCloseTo(0);
  });
});
