import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';

/** A series R circuit with an optional inductor and capacitor: undefined means that part is not in the circuit. */
export type SeriesCircuit = {
  readonly voltageRms: number;
  readonly frequency: number;
  readonly resistance: number;
  readonly inductance: number | undefined;
  readonly capacitance: number | undefined;
};

export const seriesCircuit = ({ voltageRms, frequency, resistance, inductance, capacitance }: SeriesCircuit) => {
  const omega = 2 * Math.PI * frequency;
  const inductiveReactance = inductance === undefined ? 0 : omega * inductance;
  const capacitiveReactance = capacitance === undefined ? 0 : 1 / (omega * capacitance);
  const reactance = inductiveReactance - capacitiveReactance;
  const impedance = Math.hypot(resistance, reactance);
  const current = voltageRms / impedance;
  const hasBoth = inductance !== undefined && capacitance !== undefined;

  return {
    inductiveReactance,
    capacitiveReactance,
    reactance,
    impedance,
    current,
    voltageR: current * resistance,
    voltageL: current * inductiveReactance,
    voltageC: current * capacitiveReactance,
    /** Radians, positive when the supply voltage leads the current. */
    phase: Math.atan2(reactance, resistance),
    resonantFrequency: hasBoth ? 1 / (2 * Math.PI * Math.sqrt(inductance * capacitance)) : undefined,
  };
};

/** Frequencies closer than this fraction of f0 count as at resonance. */
const RESONANCE_TOLERANCE = 0.005;

const tex = (value: number) => texNumber(value, 3);

const phaseStep = (phase: number, voltageR: number, voltageSupply: number): WorkingStep => {
  const degrees = Math.abs((phase * 180) / Math.PI);
  const ratio = `\\tan\\theta = \\frac{X_{L} - X_{C}}{R}`;
  const check = `$\\cos\\theta = \\frac{V_{R}}{V_{S}} = \\frac{${tex(voltageR)}}{${tex(voltageSupply)}}$`;
  const lead =
    degrees < 0.05
      ? 'The supply voltage and the current are in phase.'
      : phase > 0
        ? `The supply voltage **leads** the current by ${tex(degrees)} degrees (inductive: $X_{L} > X_{C}$).`
        : `The supply voltage **lags** the current by ${tex(degrees)} degrees (capacitive: $X_{C} > X_{L}$).`;

  return { title: 'Phase angle', text: `$${ratio} = ${tex(Math.tan(phase))}$, so $\\theta = ${tex(degrees)}^{\\circ}$ (check: ${check}). Phasors: $V_{R}$ along the current, $V_{L}$ 90 degrees ahead, $V_{C}$ 90 degrees behind. ${lead}` };
};

type Reactances = { readonly inductive: number; readonly capacitive: number };

const resonanceSteps = (circuit: SeriesCircuit, inductance: number, capacitance: number, f0: number, reactances: Reactances): WorkingStep[] => {
  const { frequency, resistance, voltageRms } = circuit;
  const isAtResonance = Math.abs(frequency - f0) < RESONANCE_TOLERANCE * f0;
  const needed = 1 / (2 * Math.PI * frequency * reactances.inductive);
  const direction = reactances.capacitive > reactances.inductive ? 'raise' : 'lower';
  const reason =
    reactances.capacitive > reactances.inductive
      ? '$X_{C} > X_{L}$ (the supply voltage lags the current). Raising $f$ lowers $X_{C}$ and raises $X_{L}$ until they are equal.'
      : '$X_{L} > X_{C}$ (the supply voltage leads the current). Lowering $f$ lowers $X_{L}$ and raises $X_{C}$ until they are equal.';

  return [
    { title: 'Resonant frequency', text: `$f_{0} = \\frac{1}{2\\pi\\sqrt{LC}} = \\frac{1}{2\\pi\\sqrt{${tex(inductance)} \\times ${tex(capacitance)}}} = ${tex(f0)}$ Hz.` },
    {
      title: 'Raise or lower f?',
      text: isAtResonance ? 'The circuit is already at resonance: $X_{L} = X_{C}$.' : `To reach resonance **${direction}** the frequency from ${tex(frequency)} Hz towards ${tex(f0)} Hz, because ${reason}`,
    },
    { title: 'Capacitance for resonance at this f', text: `Resonance needs $X_{C} = X_{L}$, so $C = \\frac{1}{2\\pi f X_{L}} = \\frac{1}{2\\pi \\times ${tex(frequency)} \\times ${tex(reactances.inductive)}} = ${tex(needed)}$ F.` },
    { title: 'Current at resonance', text: `$Z = R$, so $\\mathrm{I} = \\frac{V}{R} = \\frac{${tex(voltageRms)}}{${tex(resistance)}} = ${tex(voltageRms / resistance)}$ A, the maximum current.` },
  ];
};

/** Exam working for a series circuit: reactances, Z, I, the three voltages, the phase angle and, with L and C, resonance. */
export const acCircuitWorking = (circuit: SeriesCircuit): WorkingStep[] => {
  const { voltageRms, frequency, resistance, inductance, capacitance } = circuit;
  const result = seriesCircuit(circuit);
  const { inductiveReactance, capacitiveReactance, reactance, impedance, current, voltageR, voltageL, voltageC, phase, resonantFrequency } = result;

  const reactanceStep: WorkingStep = {
    title: 'Reactances',
    text: [
      inductance === undefined ? undefined : `$X_{L} = 2\\pi f L = 2\\pi \\times ${tex(frequency)} \\times ${tex(inductance)} = ${tex(inductiveReactance)}\\,\\Omega$.`,
      capacitance === undefined ? undefined : `$X_{C} = \\frac{1}{2\\pi f C} = \\frac{1}{2\\pi \\times ${tex(frequency)} \\times ${tex(capacitance)}} = ${tex(capacitiveReactance)}\\,\\Omega$.`,
    ]
      .filter((part) => part !== undefined)
      .join(' '),
  };
  const impedanceStep: WorkingStep = { title: 'Impedance', text: `$Z = \\sqrt{R^{2} + (X_{L} - X_{C})^{2}} = \\sqrt{${tex(resistance)}^{2} + (${tex(inductiveReactance)} - ${tex(capacitiveReactance)})^{2}} = ${tex(impedance)}\\,\\Omega$.` };
  const currentStep: WorkingStep = { title: 'Current', text: `$\\mathrm{I} = \\frac{V}{Z} = \\frac{${tex(voltageRms)}}{${tex(impedance)}} = ${tex(current)}$ A (rms, the same everywhere in a series circuit).` };
  const voltageStep: WorkingStep = {
    title: 'Voltages across each part',
    text: [
      `$V_{R} = \\mathrm{I}R = ${tex(current)} \\times ${tex(resistance)} = ${tex(voltageR)}$ V.`,
      inductance === undefined ? undefined : `$V_{L} = \\mathrm{I}X_{L} = ${tex(voltageL)}$ V.`,
      capacitance === undefined ? undefined : `$V_{C} = \\mathrm{I}X_{C} = ${tex(voltageC)}$ V.`,
      `They add as phasors, not numbers: $V_{S} = \\sqrt{V_{R}^{2} + (V_{L} - V_{C})^{2}} = ${tex(Math.hypot(voltageR, reactance * current))}$ V.`,
    ]
      .filter((part) => part !== undefined)
      .join(' '),
  };
  const steps = [reactanceStep, impedanceStep, currentStep, voltageStep, phaseStep(phase, voltageR, voltageRms)];
  if (inductance === undefined || capacitance === undefined || resonantFrequency === undefined) return steps;

  return [...steps, ...resonanceSteps(circuit, inductance, capacitance, resonantFrequency, { inductive: inductiveReactance, capacitive: capacitiveReactance })];
};
