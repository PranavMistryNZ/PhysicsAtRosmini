export type SwitchPosition = 'A' | 'B' | 'none';
export type RcParts = { readonly emf: number; readonly ohms: number; readonly farads: number };
export type RcPhase = { readonly pos: SwitchPosition; readonly t: number; readonly startVolts: number };

export const timeConstant = ({ ohms, farads }: RcParts) => ohms * farads;

/** A charges towards the emf, B discharges to zero, open holds the voltage. */
export const capacitorVolts = ({ pos, t, startVolts }: RcPhase, parts: RcParts) => {
  const decay = Math.exp(-t / timeConstant(parts));
  if (pos === 'A') return parts.emf + (startVolts - parts.emf) * decay;
  if (pos === 'B') return startVolts * decay;

  return startVolts;
};

export const circuitCurrent = (phase: RcPhase, parts: RcParts) => {
  if (phase.pos === 'A') return (parts.emf - capacitorVolts(phase, parts)) / parts.ohms;
  if (phase.pos === 'B') return -capacitorVolts(phase, parts) / parts.ohms;

  return 0;
};

export const TAU_ROWS = [0, 1, 2, 3, 4, 5] as const;
