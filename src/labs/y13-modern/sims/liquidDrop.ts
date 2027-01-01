export type DropStage = 'volume' | 'surface' | 'coulomb' | 'asymmetry';

/** Cumulative: each stage includes every earlier one. Label strings are what the SegmentedControl shows. */
export const DROP_STAGES = [
  ['volume', 'Volume'],
  ['surface', '+ Surface'],
  ['coulomb', '+ Coulomb'],
  ['asymmetry', '+ Asymmetry'],
] as const satisfies readonly (readonly [DropStage, string])[];

/** Fitted coefficients in MeV, as quoted by Rohlf, Modern Physics from alpha to Z0. */
const COEFFICIENTS_MEV = { volume: 15.75, surface: 17.8, coulomb: 0.711, asymmetry: 23.7 } as const;

export type TermsPerNucleon = Readonly<Record<DropStage, number>>;

/** Signed contribution of each term per nucleon in MeV: volume positive, the rest negative or zero. */
export const termsPerNucleon = (a: number, z: number): TermsPerNucleon => ({
  volume: COEFFICIENTS_MEV.volume,
  surface: -COEFFICIENTS_MEV.surface / a ** (1 / 3),
  coulomb: (-COEFFICIENTS_MEV.coulomb * z * (z - 1)) / a ** (4 / 3),
  asymmetry: (-COEFFICIENTS_MEV.asymmetry * (a - 2 * z) ** 2) / a ** 2,
});

/** The terms in the model at `stage`: it and every earlier one. */
export const stagesUpTo = (stage: DropStage): readonly DropStage[] => DROP_STAGES.slice(0, DROP_STAGES.findIndex(([name]) => name === stage) + 1).map(([name]) => name);

/** Binding energy per nucleon in MeV from every term up to and including `stage`. */
export const bindingPerNucleonUpTo = (a: number, z: number, stage: DropStage): number => {
  const terms = termsPerNucleon(a, z);

  return stagesUpTo(stage).reduce((total, name) => total + terms[name], 0);
};

/** Proton number of the most stable nucleus with A nucleons, unrounded, for drawing a smooth curve: A / (2 + 0.0155 A^(2/3)). */
export const stableZ = (a: number): number => a / (2 + 0.0155 * a ** (2 / 3));
