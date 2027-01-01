import katex from 'katex';
import { describe, expect, it } from 'vitest';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { acCircuitWorking } from './acCircuitMaths';
import { rmsWorking } from './acMaths';
import { batteryWorking } from './batteryMaths';
import { combineWorking } from './combineMaths';
import { kirchhoffWorking } from './kirchhoffMaths';
import { lrWorking } from './lrMaths';
import { rcWorking } from './rcMaths';
import { txWorking } from './txMaths';

const MATHS = /\$([^$]+)\$/g;
const SERIES = { voltageRms: 12, frequency: 200, resistance: 20 };
const KIRCHHOFF = { e1: 12, e2: 6, r1: 4, r2: 2, r3: 6 };
const TX = { isAc: true, primaryVolts: 230, primaryTurns: 1000, secondaryTurns: 50, loadOhms: 10 };

const WORKINGS: ReadonlyArray<readonly [string, WorkingStep[]]> = [
  ['RL circuit', acCircuitWorking({ ...SERIES, inductance: 0.05, capacitance: undefined })],
  ['RC circuit', acCircuitWorking({ ...SERIES, inductance: undefined, capacitance: 10e-6 })],
  ['LCR circuit', acCircuitWorking({ ...SERIES, inductance: 0.05, capacitance: 10e-6 })],
  ['rms', rmsWorking(12, 6)],
  ['internal resistance', batteryWorking(6, 1.5, 5, 10)],
  ['capacitors in series', combineWorking('ser', 12, 2, 6, 4)],
  ['capacitors in parallel', combineWorking('par', 12, 2, 6, 4)],
  ['capacitors mixed', combineWorking('mix', 12, 2, 6, 4)],
  ['Kirchhoff', kirchhoffWorking(KIRCHHOFF, { d: [1, 1, 1], left: 1, right: 1 })],
  ['Kirchhoff, arrows reversed', kirchhoffWorking(KIRCHHOFF, { d: [-1, -1, -1], left: -1, right: -1 })],
  ['LR switch-on', lrWorking({ emf: 9, henries: 1.5, ohms: 12, innerOhms: 3 })],
  ['RC through R', rcWorking({ emf: 12, ohms: 20e3, farads: 470e-6, bulbOhms: 0 })],
  ['RC through R and a bulb', rcWorking({ emf: 12, ohms: 20e3, farads: 470e-6, bulbOhms: 20e3 })],
  ['ideal transformer', txWorking({ ...TX, efficiency: 1 })],
  ['real transformer', txWorking({ ...TX, efficiency: 0.8 })],
];

describe('electrical exam working', () => {
  it.each(WORKINGS)('writes maths KaTeX can typeset: %s', (_name, steps) => {
    const maths = steps.flatMap(({ text }) => [...text.matchAll(MATHS)].map((match) => match[1] ?? ''));

    expect(maths.length).toBeGreaterThan(0);
    maths.forEach((tex) => expect(() => katex.renderToString(tex, { throwOnError: true })).not.toThrow());
  });
});
