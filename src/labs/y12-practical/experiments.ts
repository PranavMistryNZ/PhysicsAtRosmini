import type { TransformId } from './plotter';

export type Experiment = {
  readonly id: string;
  readonly name: string;
  readonly xName: string;
  readonly xUnit: string;
  readonly yName: string;
  readonly yUnit: string;
  /** The true relationship. */
  readonly law: (x: number) => number;
  /** Random error as a share of each reading. */
  readonly pct: number;
  readonly domain: readonly [number, number];
  readonly step: number;
  /** The transformation that straightens the law. */
  readonly good: TransformId;
  /** TeX sentence about what the gradient means, given the fitted gradient. */
  readonly meaning: (gradient: number) => string;
};

export const EXPERIMENTS: readonly Experiment[] = [
  {
    id: 'light',
    name: 'Light intensity and distance',
    xName: 'd',
    xUnit: 'm',
    yName: 'I',
    yUnit: 'W m⁻²',
    law: (d) => 8 / (d * d),
    pct: 0.04,
    domain: [0.5, 3.0],
    step: 0.1,
    good: 'inv2',
    meaning: (m) => `The gradient is the lamp's constant: $k \\approx ${m.toFixed(1)}$ in $I = \\frac{k}{d^{2}}$. Students often report the gradient of the raw graph instead, which is meaningless for a curve.`,
  },
  {
    id: 'pend',
    name: 'Pendulum period and length',
    xName: 'L',
    xUnit: 'm',
    yName: 'T',
    yUnit: 's',
    law: (L) => 2 * Math.PI * Math.sqrt(L / 9.8),
    pct: 0.02,
    domain: [0.1, 1.2],
    step: 0.05,
    good: 'sqrt',
    meaning: (m) => `The gradient is $\\frac{2\\pi}{\\sqrt{g}}$, so $g = \\left(\\frac{2\\pi}{m}\\right)^{2} \\approx ${((2 * Math.PI / m) ** 2).toFixed(1)}\\,\\mathrm{m\\,s^{-2}}$.`,
  },
  {
    id: 'brake',
    name: 'Braking distance and speed',
    xName: 'v',
    xUnit: 'm s⁻¹',
    yName: 'd',
    yUnit: 'm',
    law: (v) => (v * v) / 10,
    pct: 0.03,
    domain: [2, 20],
    step: 0.5,
    good: 'x2',
    meaning: (m) => `The gradient is $\\frac{1}{2a}$, so $a = \\frac{1}{2m} \\approx ${(1 / (2 * m)).toFixed(1)}\\,\\mathrm{m\\,s^{-2}}$ (the deceleration).`,
  },
  {
    id: 'current',
    name: 'Current and resistance (fixed voltage)',
    xName: 'R',
    xUnit: 'Ω',
    yName: 'I',
    yUnit: 'A',
    law: (R) => 6 / R,
    pct: 0.03,
    domain: [1, 12],
    step: 0.5,
    good: 'inv',
    meaning: (m) => `The gradient is the supply voltage: $V = $ gradient $\\approx ${m.toFixed(2)}\\,\\mathrm{V}$, from $I = \\frac{V}{R}$.`,
  },
];

/** A repeatable "random" error between -1 and 1 for each seed. */
export const rnd = (seed: number) => {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;

  return (value - Math.floor(value)) * 2 - 1;
};

export const reading = (experiment: Experiment, x: number, seed: number) => experiment.law(x) * (1 + experiment.pct * rnd(seed));

const RAW_X_MARGIN = 1.04;
const RAW_Y_MARGIN = 1.12;

export const rawXMax = (experiment: Experiment) => experiment.domain[1] * RAW_X_MARGIN;

const DOMAIN_SAMPLES = 100;

/** The top of the raw graph's y-axis: the largest law value over the whole domain, with room for the random error. */
export const rawYMax = (experiment: Experiment) => {
  const [low, high] = experiment.domain;
  const values = Array.from({ length: DOMAIN_SAMPLES + 1 }, (_, step) => experiment.law(low + ((high - low) * step) / DOMAIN_SAMPLES));

  return Math.max(...values) * (1 + experiment.pct) * RAW_Y_MARGIN;
};
