import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';

export type Arrangement = 'ser' | 'par' | 'mix';
export type CapacitorShare = { readonly microFarads: number; readonly microCoulombs: number; readonly volts: number };

/** Total capacitance in uF and what each capacitor holds. C3 is used only in the mixed arrangement. */
export const combineCapacitors = (mode: Arrangement, volts: number, c1: number, c2: number, c3: number) => {
  if (mode === 'ser') {
    const total = 1 / (1 / c1 + 1 / c2);
    const charge = total * volts;

    return { total, caps: [share(c1, charge, charge / c1), share(c2, charge, charge / c2)] };
  }
  if (mode === 'par') return { total: c1 + c2, caps: [share(c1, c1 * volts, volts), share(c2, c2 * volts, volts)] };

  const pair = c2 + c3;
  const total = 1 / (1 / c1 + 1 / pair);
  const charge = total * volts;
  const pairVolts = charge / pair;

  return { total, caps: [share(c1, charge, charge / c1), share(c2, c2 * pairVolts, pairVolts), share(c3, c3 * pairVolts, pairVolts)] };
};

const MICRO_FARAD = '\\ \\mu\\text{F}';
const MICRO_COULOMB = '\\ \\mu\\text{C}';
const n = (value: number) => texNumber(value, 3);

/** Exam working for the arrangement shown: total C, Q = CV, the voltage on each capacitor, and what the total does to Q and tau = RC. */
export const combineWorking = (mode: Arrangement, volts: number, c1: number, c2: number, c3: number): WorkingStep[] => {
  const { total, caps } = combineCapacitors(mode, volts, c1, c2, c3);
  const [first, second, third] = caps;
  const charge = total * volts;
  const pair = c2 + c3;
  const parallelTotal = `C_{T} = C_{1} + C_{2} = ${n(c1)} + ${n(c2)} = ${n(total)}${MICRO_FARAD}`;
  const totalText = {
    ser: `$\\frac{1}{C_{T}} = \\frac{1}{C_{1}} + \\frac{1}{C_{2}} = \\frac{1}{${n(c1)}} + \\frac{1}{${n(c2)}}$, so $C_{T} = ${n(total)}${MICRO_FARAD}$.`,
    par: `$${parallelTotal}$.`,
    mix: `Parallel pair first: $C_{23} = C_{2} + C_{3} = ${n(c2)} + ${n(c3)} = ${n(pair)}${MICRO_FARAD}$. Then in series with $C_{1}$: $\\frac{1}{C_{T}} = \\frac{1}{${n(c1)}} + \\frac{1}{${n(pair)}}$, so $C_{T} = ${n(total)}${MICRO_FARAD}$.`,
  }[mode];
  const voltageText = {
    ser: `Series capacitors carry the same charge: $V_{1} = Q/C_{1} = ${n(first?.volts ?? 0)}\\ \\text{V}$ and $V_{2} = Q/C_{2} = ${n(second?.volts ?? 0)}\\ \\text{V}$. Check: $V_{1} + V_{2} = ${n((first?.volts ?? 0) + (second?.volts ?? 0))}\\ \\text{V}$, the supply voltage.`,
    par: `Parallel capacitors share the supply voltage: $V_{1} = V_{2} = ${n(volts)}\\ \\text{V}$, so $Q_{1} = C_{1}V = ${n(first?.microCoulombs ?? 0)}${MICRO_COULOMB}$ and $Q_{2} = C_{2}V = ${n(second?.microCoulombs ?? 0)}${MICRO_COULOMB}$. Check: $Q_{1} + Q_{2} = ${n(charge)}${MICRO_COULOMB}$.`,
    mix: `$V_{1} = Q/C_{1} = ${n(first?.volts ?? 0)}\\ \\text{V}$. The pair gets the rest: $V_{23} = Q/C_{23} = ${n(second?.volts ?? 0)}\\ \\text{V}$ across both $C_{2}$ and $C_{3}$, so $Q_{2} = ${n(second?.microCoulombs ?? 0)}${MICRO_COULOMB}$ and $Q_{3} = ${n(third?.microCoulombs ?? 0)}${MICRO_COULOMB}$. Check: $V_{1} + V_{23} = ${n((first?.volts ?? 0) + (second?.volts ?? 0))}\\ \\text{V}$.`,
  }[mode];
  const isSmaller = mode !== 'par';
  const effect = isSmaller
    ? `$C_{T}$ is smaller than $C_{1}$, so the supply moves less charge ($Q = C_{T}V$) and the time constant $\\tau = RC_{T}$ is shorter: the capacitors charge faster.`
    : `$C_{T}$ is larger than either capacitor, so the supply moves more charge ($Q = C_{T}V$) and $\\tau = RC_{T}$ is longer: the capacitors charge more slowly.`;

  return [
    { title: 'Total capacitance', text: totalText },
    { title: 'Total charge', text: `$Q = C_{T}V = ${n(total)}${MICRO_FARAD} \\times ${n(volts)}\\ \\text{V} = ${n(charge)}${MICRO_COULOMB}$.` },
    { title: 'Voltage and charge on each', text: voltageText },
    { title: 'Effect of the total C', text: effect },
  ];
};

const share = (microFarads: number, microCoulombs: number, volts: number): CapacitorShare => ({ microFarads, microCoulombs, volts });
