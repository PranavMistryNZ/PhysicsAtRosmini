import type { Point } from '../../../simulation/drawing';

/** Where a point at distance `rho` from the wheel centre sits, `phi` turned forward from the bottom. Metres, y up. */
export const offsetFromCentre = (rho: number, phi: number): Point => [-rho * Math.sin(phi), -rho * Math.cos(phi)];

/** The point that started at the bottom of a wheel of `radius` that has turned `theta` from rest; x is measured from the starting centre. */
export const pointPosition = (radius: number, rho: number, theta: number): Point => {
  const [dx, dy] = offsetFromCentre(rho, theta);

  return [radius * theta + dx, radius + dy];
};

export const translationVelocity = (speed: number): Point => [speed, 0];

/** Size rho * omega, at right angles to the radius. */
export const rotationVelocity = (speed: number, radius: number, rho: number, phi: number): Point => {
  const omega = speed / radius;

  return [-rho * omega * Math.cos(phi), rho * omega * Math.sin(phi)];
};

export const pointVelocity = (speed: number, radius: number, rho: number, phi: number): Point => {
  const [tx, ty] = translationVelocity(speed);
  const [rx, ry] = rotationVelocity(speed, radius, rho, phi);

  return [tx + rx, ty + ry];
};

export const speedOf = ([x, y]: Point) => Math.hypot(x, y);
