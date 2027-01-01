import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { examRise, type SwitchPosition } from './rcMaths';

export type LrParts = { readonly emf: number; readonly henries: number; readonly ohms: number; readonly innerOhms: number };
export type LrPhase = { readonly pos: SwitchPosition; readonly t: number; readonly startAmps: number };

export const timeConstant = ({ henries, ohms, innerOhms }: LrParts) => henries / (ohms + innerOhms);

export const maxCurrent = ({ emf, ohms, innerOhms }: LrParts) => emf / (ohms + innerOhms);

/** A grows towards the maximum, B decays from the current it started with, open carries none. */
export const inductorCurrent = ({ pos, t, startAmps }: LrPhase, parts: LrParts) => {
  const decay = Math.exp(-t / timeConstant(parts));
  if (pos === 'A') return maxCurrent(parts) + (startAmps - maxCurrent(parts)) * decay;
  if (pos === 'B') return startAmps * decay;

  return 0;
};

/** Terminal voltage of the inductor: the supply less the drop across R, or minus that drop with the battery removed. */
export const inductorVolts = (phase: LrPhase, parts: LrParts) => {
  const amps = inductorCurrent(phase, parts);
  if (phase.pos === 'A') return parts.emf - amps * parts.ohms;
  if (phase.pos === 'B') return -amps * parts.ohms;

  return 0;
};

/** The coil's induced emf: what is left of the supply once the resistances have their share, or minus the whole drop. */
export const backEmf = (phase: LrPhase, parts: LrParts) => {
  const drop = inductorCurrent(phase, parts) * (parts.ohms + parts.innerOhms);
  if (phase.pos === 'A') return parts.emf - drop;
  if (phase.pos === 'B') return -drop;

  return 0;
};

/** Exam working for switching on: tau, the maximum current, the 63% method, flux, energy and why the lamp lights late and dim. */
export const lrWorking = (parts: LrParts): WorkingStep[] => {
  const { emf, henries, ohms, innerOhms } = parts;
  const total = ohms + innerOhms;
  const tau = timeConstant(parts);
  const peak = maxCurrent(parts);
  const [first, second, third] = examRise(peak);

  return [
    { title: 'Total resistance and time constant', text: `$R_{\\text{total}} = R_{\\text{coil}} + R_{\\text{load}} = ${texNumber(innerOhms, 3)} + ${texNumber(ohms, 3)} = ${texNumber(total, 3)}\\,\\Omega$. $\\tau = \\frac{L}{R_{\\text{total}}} = \\frac{${texNumber(henries, 3)}}{${texNumber(total, 3)}} = ${texNumber(tau, 3)}$ s.` },
    { title: 'Maximum current', text: `When steady there is no back emf, so only the resistance limits the current: $\\mathrm{I}_{\\text{max}} = \\frac{\\varepsilon}{R_{\\text{coil}} + R_{\\text{load}}} = \\frac{${texNumber(emf, 3)}}{${texNumber(total, 3)}} = ${texNumber(peak, 3)}$ A.` },
    {
      title: 'Current at 1, 2 and 3 time constants',
      text: `Each $\\tau$ the current closes 63% of the gap to $\\mathrm{I}_{\\text{max}}$. $\\mathrm{I}_{1} = 0.63 \\times ${texNumber(peak, 3)} = ${texNumber(first, 3)}$ A; $\\mathrm{I}_{2} = \\mathrm{I}_{1} + 0.63(\\mathrm{I}_{\\text{max}} - \\mathrm{I}_{1}) = ${texNumber(second, 3)}$ A; $\\mathrm{I}_{3} = ${texNumber(third, 3)}$ A. Check with $\\mathrm{I}_{\\text{max}}(1 - e^{-3}) = ${texNumber(peak * (1 - Math.exp(-3)), 3)}$ A.`,
    },
    { title: 'Flux', text: `$\\Phi = L\\mathrm{I}_{\\text{max}} = ${texNumber(henries, 3)} \\times ${texNumber(peak, 3)} = ${texNumber(henries * peak, 3)}$ Wb (flux linkage of the coil).` },
    { title: 'Energy stored', text: `$E = \\tfrac{1}{2}L\\mathrm{I}_{\\text{max}}^{2} = \\tfrac{1}{2} \\times ${texNumber(henries, 3)} \\times ${texNumber(peak, 3)}^{2} = ${texNumber(0.5 * henries * peak * peak, 3)}$ J, held in the magnetic field.` },
    {
      title: 'Why the lamp lights late and dimmer',
      text: `At switch-on the current rises, so the flux rises and the coil induces a back emf that opposes the rise (Lenz). At first the back emf takes the whole ${texNumber(emf, 3)} V, so the lamp gets almost no current; it grows as the current levels off and the back emf falls to zero. The lamp is dimmer than without the coil because the coil's resistance shares the supply: the lamp only gets $\\mathrm{I}_{\\text{max}}R_{\\text{load}} = ${texNumber(peak * ohms, 3)}$ V of the ${texNumber(emf, 3)} V.`,
    },
  ];
};
