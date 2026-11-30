const MU_0 = 4 * Math.PI * 1e-7;
const REFERENCE_FIELD = (MU_0 * 200 * 2) / 0.2;

export type IndCoil = {
  /** Effective relative permeability of the core when it fills the coil. */
  readonly coreMu: number;
  /** Fraction of the coil length the core fills, 0 to 1. */
  readonly inserted: number;
  readonly turns: number;
  readonly areaM2: number;
  readonly lengthM: number;
  readonly amps: number;
};

/** The graph's fixed flux-linkage axis: 4 times the default air-core coil at 2 A, so every change shows as a steeper or flatter line. */
export const FLUX_LINKAGE_AXIS = (4 * MU_0 * 200 * 200 * 5e-4 * 2) / 0.2;
export const MAX_AMPS = 2;

/** Long-coil approximation of the inductance of the air-core coil. */
export const airInductance = ({ turns, areaM2, lengthM }: IndCoil) => (MU_0 * turns * turns * areaM2) / lengthM;

/** Effective relative permeability of the whole coil, with the core filling a fraction of it. */
export const effectiveMu = ({ coreMu, inserted }: IndCoil) => 1 - inserted + inserted * coreMu;

export const inductance = (coil: IndCoil) => airInductance(coil) * effectiveMu(coil);

export const coreField = (coil: IndCoil) => (MU_0 * effectiveMu(coil) * coil.turns * coil.amps) / coil.lengthM;

/** Number of field lines drawn, on a scale where the default air-core coil at 2 A shows 4. */
export const fieldLineCount = (coil: IndCoil) => (coil.amps > 0.01 ? Math.max(1, Math.min(16, Math.round((coreField(coil) / REFERENCE_FIELD) * 4))) : 0);

/** End of the flux-linkage line on the graph: the current where it leaves the axis, and the flux linkage there. */
export const graphEnd = (henries: number): [amps: number, fluxLinkage: number] => {
  const amps = Math.min(MAX_AMPS, FLUX_LINKAGE_AXIS / henries);

  return [amps, amps * henries];
};
