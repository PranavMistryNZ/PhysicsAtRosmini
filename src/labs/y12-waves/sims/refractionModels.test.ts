import { describe, expect, it } from 'vitest';
import { stepCar, type Car, type Ground } from './refractionModels';

const RADIANS = Math.PI / 180;
const GROUND: Ground = { axle: 1, fastSpeed: 2, slowSpeed: 1 };
const STEP_SECONDS = 0.0005;

const driveIntoMud = (incidence: number) => {
  let car: Car = { x: 0, y: -2, heading: incidence };
  while (car.y < 2) car = stepCar(car, STEP_SECONDS, GROUND);

  return car;
};

describe('car driving from asphalt into mud', () => {
  it('turns towards the normal by Snell\'s law, sin of the new angle = slow / fast x sin of the old', () => {
    const incidence = 50 * RADIANS;
    const { heading } = driveIntoMud(incidence);

    expect(heading).toBeLessThan(incidence);
    expect(Math.sin(heading) / Math.sin(incidence)).toBeCloseTo(GROUND.slowSpeed / GROUND.fastSpeed, 2);
  });

  it('does not turn when it drives straight along the normal', () => {
    expect(driveIntoMud(0).heading).toBe(0);
  });
});
