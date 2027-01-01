import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { texNumber } from '../../../simulation/texNumber';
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

const f = (value: number) => texNumber(value, 3);

/** Working for one arrangement (0 single, 1 parallel, 2 series) carrying the mass. */
export const springsWorking = (p: SpringParams, which: 0 | 1 | 2): WorkingStep[] => {
  const all = arrangements(p, 0);
  const [single, chosen] = [all[0], all[which]];
  if (!single || !chosen) return [];

  const combine = [
    `One spring: $k = ${f(p.k)}\\ \\text{N m}^{-1}$.`,
    `Parallel: the springs share the load, so $k = k_1 + k_2 = ${f(p.k)} + ${f(p.k)} = ${f(chosen.stiffness)}\\ \\text{N m}^{-1}$.`,
    `Series: the same force stretches each spring, so $\\dfrac{1}{k} = \\dfrac{1}{k_1} + \\dfrac{1}{k_2} = \\dfrac{1}{${f(p.k)}} + \\dfrac{1}{${f(p.k)}}$, giving $k = ${f(chosen.stiffness)}\\ \\text{N m}^{-1}$.`,
  ][which];

  return [
    { title: 'Combined k', text: combine ?? '' },
    { title: 'Angular frequency', text: `$\\omega = \\sqrt{\\dfrac{k}{m}} = \\sqrt{\\dfrac{${f(chosen.stiffness)}}{${f(p.m)}}} = ${f(Math.sqrt(chosen.stiffness / p.m))}\\ \\text{rad s}^{-1}$.` },
    { title: 'Period', text: `$T = 2\\pi\\sqrt{\\dfrac{m}{k}} = 2\\pi\\sqrt{\\dfrac{${f(p.m)}}{${f(chosen.stiffness)}}} = ${f(chosen.T)}\\ \\text{s}$.` },
    { title: 'Stretch at rest', text: `$mg = ky$, so $y = \\dfrac{mg}{k} = \\dfrac{${f(p.m)} \\times ${f(G0)}}{${f(chosen.stiffness)}} = ${f(chosen.rest)}\\ \\text{m}$.` },
    { title: 'Compare', text: `Against one spring ($T = ${f(single.T)}\\ \\text{s}$) the period here is ${f(chosen.T / single.T)} times as long.` },
    { title: 'Exam tip', text: 'Parallel springs are stiffer, so the period is shorter. Series springs are softer, so the period is longer. Use kg and $\\text{N m}^{-1}$, never cm.' },
  ];
};
