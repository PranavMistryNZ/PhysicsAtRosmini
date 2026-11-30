import type { SwitchPosition } from './rcMaths';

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
