export type Component = 'R' | 'C' | 'L';

export const SUPPLY_VOLTS = 10;
export const PHASE_COMPONENTS = { resistance: 100, capacitance: 10e-6, inductance: 0.2 } as const;

/** Peak and average values of an AC supply across a resistor. */
export const rmsValues = (rmsVolts: number, ohms: number) => {
  const peakVolts = Math.SQRT2 * rmsVolts;
  const averagePower = (rmsVolts * rmsVolts) / ohms;

  return { peakVolts, averagePower, peakPower: 2 * averagePower, rmsAmps: rmsVolts / ohms, peakAmps: peakVolts / ohms };
};

/** Opposition to current of one component at a frequency, in ohms. */
export const opposition = (component: Component, hertz: number) => {
  if (component === 'R') return PHASE_COMPONENTS.resistance;

  return component === 'C' ? 1 / (2 * Math.PI * hertz * PHASE_COMPONENTS.capacitance) : 2 * Math.PI * hertz * PHASE_COMPONENTS.inductance;
};

/** Phase of the current ahead of the voltage: a quarter cycle for C, behind for L. */
export const currentPhase = (component: Component) => (component === 'C' ? Math.PI / 2 : component === 'L' ? -Math.PI / 2 : 0);

export type LcrParts = { readonly ohms: number; readonly henries: number; readonly farads: number };

export const lcrAt = ({ ohms, henries, farads }: LcrParts, hertz: number) => {
  const omega = 2 * Math.PI * hertz;
  const XL = omega * henries;
  const XC = 1 / (omega * farads);
  const Z = Math.hypot(ohms, XL - XC);
  const I = SUPPLY_VOLTS / Z;

  return { XL, XC, Z, I, VR: I * ohms, VL: I * XL, VC: I * XC, phi: Math.atan2(XL - XC, ohms) };
};
export type LcrAt = ReturnType<typeof lcrAt>;

export const resonantHertz = ({ henries, farads }: LcrParts) => 1 / (2 * Math.PI * Math.sqrt(henries * farads));

export const LCR_MIN_EXPONENT = 1;
export const LCR_MAX_EXPONENT = 3.5;

/** Frequency slider value that sits on resonance, kept inside the slider's range. */
export const resonanceExponent = (parts: LcrParts) => Math.max(LCR_MIN_EXPONENT, Math.min(LCR_MAX_EXPONENT, Math.log10(resonantHertz(parts))));

export type LcrRegion = 'resonance' | 'below' | 'above';

export const lcrRegion = ({ XL, XC }: LcrAt): LcrRegion => {
  const ratio = XL / XC;
  if (Math.abs(Math.log(ratio)) < 0.03) return 'resonance';

  return ratio < 1 ? 'below' : 'above';
};

export type AddMode = 'V' | 'Z';

/** The three lengths of the phasor addition: along the current, the inductor and capacitor parts, their net and the resultant. */
export const phasorSum = (parts: LcrParts, hertz: number, mode: AddMode) => {
  const k = lcrAt(parts, hertz);
  const isImpedance = mode === 'Z';
  const along = isImpedance ? parts.ohms : k.VR;
  const inductor = isImpedance ? k.XL : k.VL;
  const capacitor = isImpedance ? k.XC : k.VC;
  const net = inductor - capacitor;

  return { along, inductor, capacitor, net, resultant: Math.hypot(along, net), phi: Math.atan2(net, along) };
};
