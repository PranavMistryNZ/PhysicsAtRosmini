/** Angles are in radians, measured from the normal (straight down, +y), positive towards +x. Below y = 0 is the slow medium. */

export type Car = { readonly x: number; readonly y: number; readonly heading: number };

export type Ground = { readonly axle: number; readonly fastSpeed: number; readonly slowSpeed: number };

type Point = { readonly x: number; readonly y: number };

/** The two wheels at the ends of the axle, which is at right angles to the heading. The leading wheel reaches the boundary first. */
export const carWheels = ({ x, y, heading }: Car, axle: number): { readonly leading: Point; readonly trailing: Point } => {
  const dx = (axle / 2) * Math.cos(heading);
  const dy = (axle / 2) * Math.sin(heading);

  return { leading: { x: x - dx, y: y + dy }, trailing: { x: x + dx, y: y - dy } };
};

export const wheelSpeed = ({ y }: Point, { fastSpeed, slowSpeed }: Ground) => (y > 0 ? slowSpeed : fastSpeed);

/** Each wheel rolls at the speed of the ground under it, so the car turns while only one wheel is in the mud. */
export const stepCar = (car: Car, seconds: number, ground: Ground): Car => {
  const { leading, trailing } = carWheels(car, ground.axle);
  const leadingSpeed = wheelSpeed(leading, ground);
  const trailingSpeed = wheelSpeed(trailing, ground);
  const speed = (leadingSpeed + trailingSpeed) / 2;

  return {
    x: car.x + speed * Math.sin(car.heading) * seconds,
    y: car.y + speed * Math.cos(car.heading) * seconds,
    heading: car.heading + ((leadingSpeed - trailingSpeed) / ground.axle) * seconds,
  };
};
