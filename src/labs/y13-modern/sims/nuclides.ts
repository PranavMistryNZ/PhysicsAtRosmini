import { fixed } from '../../../simulation/format';

/** Energy equal to one atomic mass unit, in MeV. */
export const MEV_PER_U = 931.5;
/** More figures than the lesson's 1.661, so masses written in kg match exam data to their last decimal place. */
export const KG_PER_U = 1.66054e-27;
const KG_PER_EXAM_UNIT = 1e-27;
export const JOULES_PER_MEV = 1.6e-13;
export const PROTON_MASS_U = 1.00728;
export const NEUTRON_MASS_U = 1.00867;

export type Nuclide = {
  readonly symbol: string;
  /** Nucleon number. */
  readonly a: number;
  /** Proton number. */
  readonly z: number;
  /** Binding energy per nucleon in MeV. */
  readonly bindingPerNucleon: number;
};

const nuclide = (symbol: string, a: number, z: number, bindingPerNucleon: number): Nuclide => ({ symbol, a, z, bindingPerNucleon });

export const NUCLIDES: readonly Nuclide[] = [
  nuclide('H', 2, 1, 1.112),
  nuclide('H', 3, 1, 2.827),
  nuclide('He', 3, 2, 2.573),
  nuclide('He', 4, 2, 7.074),
  nuclide('Li', 6, 3, 5.332),
  nuclide('Li', 7, 3, 5.606),
  nuclide('Be', 9, 4, 6.463),
  nuclide('B', 11, 5, 6.928),
  nuclide('C', 12, 6, 7.68),
  nuclide('N', 14, 7, 7.476),
  nuclide('O', 16, 8, 7.976),
  nuclide('Ne', 20, 10, 8.032),
  nuclide('Mg', 24, 12, 8.261),
  nuclide('Si', 28, 14, 8.448),
  nuclide('S', 32, 16, 8.493),
  nuclide('Ca', 40, 20, 8.551),
  nuclide('Fe', 56, 26, 8.79),
  nuclide('Ni', 62, 28, 8.795),
  nuclide('Cu', 63, 29, 8.752),
  nuclide('Zn', 64, 30, 8.736),
  nuclide('Zr', 90, 40, 8.71),
  nuclide('Kr', 92, 36, 8.513),
  nuclide('Sn', 120, 50, 8.505),
  nuclide('Ba', 141, 56, 8.326),
  nuclide('Au', 197, 79, 7.916),
  nuclide('Pb', 208, 82, 7.868),
  nuclide('Ra', 226, 88, 7.662),
  nuclide('U', 235, 92, 7.591),
  nuclide('U', 238, 92, 7.57),
  nuclide('Pu', 239, 94, 7.56),
];

export type MassUnit = 'u' | 'kg';

export const MASS_UNITS = [
  ['u', 'u'],
  ['kg', '× 10⁻²⁷ kg'],
] as const satisfies readonly (readonly [MassUnit, string])[];

/** A mass held in u, written in the chosen unit. Exam papers give kg as a multiple of 10^-27 kg. */
export const massText = (massU: number, unit: MassUnit, places: number) =>
  unit === 'u' ? `${fixed(massU, places)} u` : `${fixed((massU * KG_PER_U) / KG_PER_EXAM_UNIT, places)} × 10⁻²⁷ kg`;

export const nuclideName =({ symbol, a }: Nuclide) => `${symbol}-${a}`;

export const findNuclide = (name: string) => NUCLIDES.find((candidate) => nuclideName(candidate) === name)!;

export type BindingSummary = {
  readonly neutrons: number;
  /** MeV. */
  readonly totalBinding: number;
  /** Mass defect in u. */
  readonly massDefect: number;
  /** Mass of the nucleons if they were separate, in u. */
  readonly separateMass: number;
};

export const summarise = ({ a, z, bindingPerNucleon }: Nuclide): BindingSummary => {
  const neutrons = a - z;
  const totalBinding = a * bindingPerNucleon;

  return { neutrons, totalBinding, massDefect: totalBinding / MEV_PER_U, separateMass: z * PROTON_MASS_U + neutrons * NEUTRON_MASS_U };
};
