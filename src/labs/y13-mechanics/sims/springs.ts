import { G0, TAU } from './mechCommon';

export const NATURAL_LENGTH = 0.25;

export type SpringParams = { readonly k: number; readonly m: number; readonly A: number };
export type Arrangement = { readonly name: string; readonly stiffness: number; readonly springsInLine: number; readonly rest: number; readonly T: number; readonly y: number };

/** The three arrangements carrying the same mass, with position at time `t` (down from the support). */
export const arrangements = (p: SpringParams, t: number): Arrangement[] =>
  [
    { name: 'One spring', stiffness: p.k, springsInLine: 1 },
    { name: 'Two in parallel', stiffness: 2 * p.k, springsInLine: 1 },
    { name: 'Two in series', stiffness: p.k / 2, springsInLine: 2 },
  ].map((a) => {
    const rest = (p.m * G0) / a.stiffness;
    const T = TAU * Math.sqrt(p.m / a.stiffness);

    return { ...a, rest, T, y: a.springsInLine * NATURAL_LENGTH + rest + p.A * Math.cos((TAU * t) / T) };
  });
