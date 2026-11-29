import { G0 } from './mechCommon';

export const CAR_MASS = 1000;
export const MAX_SPEED = 40;

export type BankParams = { readonly degrees: number; readonly v: number; readonly r: number };

export const radiansOf = (degrees: number) => (degrees * Math.PI) / 180;

/** Forces on the car. `friction` is positive when it acts down the slope. */
export const bankForces = (p: BankParams) => {
  const theta = radiansOf(p.degrees);
  const centripetal = (p.v * p.v) / p.r;

  return {
    centripetal,
    support: CAR_MASS * (G0 * Math.cos(theta) + centripetal * Math.sin(theta)),
    friction: CAR_MASS * (centripetal * Math.cos(theta) - G0 * Math.sin(theta)),
  };
};

export const designSpeed = (r: number, degrees: number) => Math.sqrt(r * G0 * Math.tan(radiansOf(degrees)));
