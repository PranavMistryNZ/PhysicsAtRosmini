import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';

export type Cell = {readonly emf: number; readonly internal: number; readonly load: number };
export type Point = readonly [current: number, volts: number];

export const COMPARE_CELLS = [
  { internal: 0.2, color: '#5fd39a', tag: 'good' },
  { internal: 4, color: '#ff8a7a', tag: 'poor' },
] as const;

export const batteryReadings = ({ emf, internal, load }: Cell) => {
  const current = emf / (load + internal);

  return { current, volts: current * load, lost: current * internal };
};

export const parallelResistance = (first: number, second: number) => (first * second) / (first + second);

const n = (value: number) => texNumber(value, 3);

/** Exam working: r from the meter readings with load 1 alone, then what closing the switch that adds load 2 in parallel does. */
export const batteryWorking = (emf: number, internal: number, load: number, secondLoad: number): WorkingStep[] => {
  const alone = batteryReadings({ emf, internal, load });
  const bothLoad = parallelResistance(load, secondLoad);
  const both = batteryReadings({ emf, internal, load: bothLoad });
  const measuredInternal = (emf - alone.volts) / alone.current;

  return [
    { title: 'Open circuit', text: `With the switch open and no current, nothing is lost across $r$, so the voltmeter reads the emf: $\\varepsilon = ${n(emf)}\\ \\text{V}$.` },
    {
      title: 'Internal resistance from the meters',
      text: `With $R_{1} = ${n(load)}\\ \\Omega$ the meters read $\\mathrm{I} = ${n(alone.current)}\\ \\text{A}$ and $V = ${n(alone.volts)}\\ \\text{V}$. Lost volts $= \\varepsilon - V = ${n(emf - alone.volts)}\\ \\text{V}$, so $r = \\frac{\\varepsilon - V}{\\mathrm{I}} = \\frac{${n(emf - alone.volts)}}{${n(alone.current)}} = ${n(measuredInternal)}\\ \\Omega$.`,
    },
    {
      title: 'Close the parallel switch',
      text: `$R_{ext} = \\frac{R_{1}R_{2}}{R_{1} + R_{2}} = \\frac{${n(load)} \\times ${n(secondLoad)}}{${n(load)} + ${n(secondLoad)}} = ${n(bothLoad)}\\ \\Omega$. Total resistance $R_{ext} + r = ${n(bothLoad + internal)}\\ \\Omega$, so $\\mathrm{I} = \\frac{\\varepsilon}{R_{ext} + r} = ${n(both.current)}\\ \\text{A}$.`,
    },
    { title: 'Lost volts and terminal voltage', text: `Lost volts $\\mathrm{I}r = ${n(both.current)} \\times ${n(internal)} = ${n(both.lost)}\\ \\text{V}$, so $V = \\varepsilon - \\mathrm{I}r = ${n(both.volts)}\\ \\text{V}$.` },
    {
      title: 'What changed',
      text: `A second path lowers the total resistance, so the current rises from $${n(alone.current)}$ to $${n(both.current)}\\ \\text{A}$. The same $r$ carries more current, so the lost volts rise from $${n(alone.lost)}$ to $${n(both.lost)}\\ \\text{V}$ and the terminal voltage falls from $${n(alone.volts)}$ to $${n(both.volts)}\\ \\text{V}$.`,
    },
    { title: 'Sense check', text: `$V = \\mathrm{I}R_{ext} = ${n(both.current)} \\times ${n(bothLoad)} = ${n(both.current * bothLoad)}\\ \\text{V}$, the same as $\\varepsilon - \\mathrm{I}r$.` },
  ];
};

/** Least-squares line V = intercept + gradient * I, or undefined with fewer than 3 points or no spread. */
export const fitLine = (points: readonly Point[]) => {
  const count = points.length;
  if (count < 3) return undefined;

  const sumX = points.reduce((sum, [x]) => sum + x, 0);
  const sumY = points.reduce((sum, [, y]) => sum + y, 0);
  const sumXX = points.reduce((sum, [x]) => sum + x * x, 0);
  const sumXY = points.reduce((sum, [x, y]) => sum + x * y, 0);
  const spread = count * sumXX - sumX * sumX;
  if (Math.abs(spread) < 1e-12) return undefined;

  const gradient = (count * sumXY - sumX * sumY) / spread;

  return { gradient, intercept: (sumY - gradient * sumX) / count };
};

/** Random mystery battery: emf in 0.5 V steps, internal resistance in 0.1 ohm steps. */
export const mysteryCell = (random: () => number = Math.random) => ({
  emf: Math.round((3 + random() * 7) * 2) / 2,
  internal: Math.round((0.5 + random() * 2.5) * 10) / 10,
});

/** How fast the charges drift on screen. */
export const dotSpeed = ({ emf, internal, load }: Cell) => emf / (load + internal) / (emf / (0.2 + internal)) * 1.5;
