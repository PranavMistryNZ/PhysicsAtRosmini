import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';

export type SwitchPosition = 'A' | 'B' | 'none';
/** bulbOhms is 0 when S2 discharges through R alone, and the bulb's resistance when the bulb is in series with R. */
export type RcParts = { readonly emf: number; readonly ohms: number; readonly farads: number; readonly bulbOhms: number };
export type RcPhase = { readonly pos: SwitchPosition; readonly t: number; readonly startVolts: number };

/** Share of the remaining difference covered in each time constant, as taught for the exam. */
const EXAM_FRACTION = 0.63;

/** Values after 1, 2 and 3 time constants of a rise from zero towards final, found the exam way: each step closes 63% of the gap. */
export const examRise = (final: number) => {
  const first = EXAM_FRACTION * final;
  const second = first + EXAM_FRACTION * (final - first);
  const third = second + EXAM_FRACTION * (final - second);

  return [first, second, third] as const;
};

export const timeConstant = ({ ohms, farads }: RcParts) => ohms * farads;

export const dischargeTimeConstant = ({ ohms, bulbOhms, farads }: RcParts) => (ohms + bulbOhms) * farads;

/** The time constant that applies in a switch position: B discharges through R and the bulb. */
export const phaseTimeConstant = (pos: SwitchPosition, parts: RcParts) => (pos === 'B' ? dischargeTimeConstant(parts) : timeConstant(parts));

/** A charges towards the emf, B discharges to zero, open holds the voltage. */
export const capacitorVolts = ({ pos, t, startVolts }: RcPhase, parts: RcParts) => {
  const decay = Math.exp(-t / phaseTimeConstant(pos, parts));
  if (pos === 'A') return parts.emf + (startVolts - parts.emf) * decay;
  if (pos === 'B') return startVolts * decay;

  return startVolts;
};

export const circuitCurrent = (phase: RcPhase, parts: RcParts) => {
  if (phase.pos === 'A') return (parts.emf - capacitorVolts(phase, parts)) / parts.ohms;
  if (phase.pos === 'B') return -capacitorVolts(phase, parts) / (parts.ohms + parts.bulbOhms);

  return 0;
};

/** Energies since the switch last moved: held by the capacitor, given by the cell (emf x charge moved), and turned to heat. */
export const rcEnergies = (phase: RcPhase, parts: RcParts) => {
  const volts = capacitorVolts(phase, parts);
  const stored = 0.5 * parts.farads * volts * volts;
  const gained = stored - 0.5 * parts.farads * phase.startVolts * phase.startVolts;
  const supplied = phase.pos === 'A' ? parts.emf * parts.farads * (volts - phase.startVolts) : 0;
  const heat = phase.pos === 'A' ? supplied - gained : phase.pos === 'B' ? -gained : 0;
  const lostInR = (heat * parts.ohms) / (parts.ohms + parts.bulbOhms);

  return { stored, supplied, lostInR, lostInBulb: heat - lostInR };
};

export const TAU_ROWS = [0, 1, 2, 3, 4, 5] as const;

const n = (value: number) => texNumber(value, 3);

const dischargeStep = (parts: RcParts): WorkingStep => {
  const { emf, ohms, bulbOhms } = parts;
  if (bulbOhms === 0) {
    return {
      title: 'Discharge through R',
      text: `With S2 through $R$ alone, $\\tau$ is unchanged. All of $V_{C} = ${n(emf)}\\ \\text{V}$ is across $R$, so $\\mathrm{I}_{0} = \\frac{V_{C}}{R} = ${n(emf / ohms)}\\ \\text{A}$, flowing the opposite way to charging.`,
    };
  }
  const totalOhms = ohms + bulbOhms;

  return {
    title: 'Discharge through R and the bulb',
    text: `S2 puts the bulb in series with $R$, so $R_{T} = ${n(ohms)} + ${n(bulbOhms)} = ${n(totalOhms)}\\ \\Omega$ and $\\tau' = R_{T}C = ${n(dischargeTimeConstant(parts))}\\ \\text{s}$, longer than $\\tau$. The capacitor starts at $V_{C} = ${n(emf)}\\ \\text{V}$, shared between $R$ and the bulb: $V_{R} = V_{C} \\times \\frac{R}{R_{T}} = ${n(emf)} \\times \\frac{${n(ohms)}}{${n(totalOhms)}} = ${n((emf * ohms) / totalOhms)}\\ \\text{V}$, below the supply voltage. $\\mathrm{I}_{0} = \\frac{V_{C}}{R_{T}} = ${n(emf / totalOhms)}\\ \\text{A}$.`,
  };
};

/** Exam working for charging an empty capacitor through R, then discharging it through R (and the bulb, if there is one). */
export const rcWorking = (parts: RcParts): WorkingStep[] => {
  const { emf, ohms, farads, bulbOhms } = parts;
  const tau = timeConstant(parts);
  const [v1, v2, v3] = examRise(emf);
  const charge = farads * emf;
  const stored = 0.5 * charge * emf;
  const supplied = charge * emf;
  const exact = [1, 2, 3].map((count) => n(emf * (1 - Math.exp(-count)))).join(',\\ ');
  const senseCheck =
    bulbOhms > 0
      ? 'More resistance in the discharge path means a smaller current, so the capacitor takes longer to discharge: $\\tau$ gets longer.'
      : 'The stored energy is lost as heat in $R$ while the capacitor discharges.';

  return [
    { title: 'Time constant', text: `$\\tau = RC = ${n(ohms)} \\times ${n(farads)} = ${n(tau)}\\ \\text{s}$: the time for $V_{C}$ to cover 63% of the difference to its final value.` },
    {
      title: 'Charging values by the 63% method',
      text: `$V_{1} = 0.63 V_{0} = 0.63 \\times ${n(emf)} = ${n(v1)}\\ \\text{V}$ at $${n(tau)}\\ \\text{s}$. $V_{2} = V_{1} + 0.63 (V_{0} - V_{1}) = ${n(v2)}\\ \\text{V}$ at $${n(2 * tau)}\\ \\text{s}$. $V_{3} = V_{2} + 0.63 (V_{0} - V_{2}) = ${n(v3)}\\ \\text{V}$ at $${n(3 * tau)}\\ \\text{s}$. Exponential check: $${exact}\\ \\text{V}$. After $5\\tau$ ($${n(5 * tau)}\\ \\text{s}$) it is full.`,
    },
    { title: 'Resistor voltage and current', text: `$V_{R} = \\varepsilon - V_{C}$, so at the start $V_{R} = ${n(emf)}\\ \\text{V}$ and $\\mathrm{I}_{0} = \\frac{\\varepsilon}{R} = \\frac{${n(emf)}}{${n(ohms)}} = ${n(emf / ohms)}\\ \\text{A}$, falling to 0 when charged.` },
    { title: 'Charge', text: `$Q_{max} = CV = ${n(farads)} \\times ${n(emf)} = ${n(charge)}\\ \\text{C}$.` },
    {
      title: 'Energy',
      text: `Stored: $\\tfrac{1}{2}CV^{2} = \\tfrac{1}{2} \\times ${n(farads)} \\times ${n(emf)}^{2} = ${n(stored)}\\ \\text{J}$. Supplied by the cell: $QV = ${n(charge)} \\times ${n(emf)} = ${n(supplied)}\\ \\text{J}$. The other $${n(supplied - stored)}\\ \\text{J}$ is heat in $R$: half of the energy supplied.`,
    },
    dischargeStep(parts),
    { title: 'Sense check', text: senseCheck },
  ];
};
