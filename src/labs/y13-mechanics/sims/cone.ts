import { G0, TAU } from './mechCommon';

export type ConeParams = { readonly length: number; readonly degrees: number; readonly m: number };

export const coneRadians = (degrees: number) => (degrees * Math.PI) / 180;

export const coneMotion = (p: ConeParams) => {
  const theta = coneRadians(p.degrees);
  const radius = p.length * Math.sin(theta);
  const period = TAU * Math.sqrt((p.length * Math.cos(theta)) / G0);

  return {
    radius,
    period,
    speed: (TAU * radius) / period,
    tension: (p.m * G0) / Math.cos(theta),
    net: p.m * G0 * Math.tan(theta),
    omega: TAU / period,
  };
};
