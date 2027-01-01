/** Joules per kg of mass lost, the c squared the course uses. */
export const C_SQUARED = 9e16;
export const JOULES_PER_MEV = 1.602e-13;
export const KG_PER_U = 1.661e-27;

/** Nuclei masses of D + T -> He-4 + n, in units of 10^-27 kg. */
export const FUSION_MASSES_E27 = { deuteron: 3.34358, triton: 5.00736, helium: 6.64466, neutron: 1.67493 } as const;
const { deuteron, triton, helium, neutron } = FUSION_MASSES_E27;
export const FUSION_MASS_DEFECT_KG = (deuteron + triton - helium - neutron) * 1e-27;
export const FUSION_ENERGY_J = FUSION_MASS_DEFECT_KG * C_SQUARED;

/** U-235 + n -> Ba-141 + Kr-92 + 3n: 0.186033 u, from 235.043930 + 1.008665 - 140.914411 - 91.926156 - 3 x 1.008665. */
export const FISSION_MASS_DEFECT_U = 0.186033;
export const FISSION_MASS_DEFECT_KG = FISSION_MASS_DEFECT_U * KG_PER_U;
export const FISSION_ENERGY_J = FISSION_MASS_DEFECT_KG * C_SQUARED;

/** A typical total for a fission reaction (about 200 MeV), used by the power station lab. Not the Ba-141 + Kr-92 value. */
export const TYPICAL_FISSION_ENERGY_J = 3.2e-11;
export const URANIUM_235_NUCLEUS_KG = 390.3e-27;
export const SECONDS_PER_DAY = 86400;

export const energyFromMassLost = (massLostKg: number) => massLostKg * C_SQUARED;

/** How close a typed half-life answer must be to the exact value, as a share of it. */
const ANSWER_TOLERANCE = 0.03;

export const isCloseEnough = (answer: number, exact: number) => Math.abs(answer - exact) <= ANSWER_TOLERANCE * exact;

export const halfLivesElapsed = (time: number, halfLife: number) => time / halfLife;

/** The amount left after the given time. */
export const amountLeft = (start: number, time: number, halfLife: number) => start * Math.pow(0.5, halfLivesElapsed(time, halfLife));

/** The light nuclei the isotope builder shades: N within 1 of Z, and for hydrogen N of 0 or 1. */
export const isInStableBand = (protons: number, neutrons: number) => (protons === 1 ? neutrons <= 1 : Math.abs(neutrons - protons) <= 1);

export type PowerStation = {
  readonly thermalPowerW: number;
  readonly reactionsPerSecond: number;
  readonly uraniumKgPerDay: number;
};

export const powerStation = (electricalPowerW: number, efficiency: number): PowerStation => {
  const thermalPowerW = electricalPowerW / efficiency;
  const reactionsPerDay = (thermalPowerW * SECONDS_PER_DAY) / TYPICAL_FISSION_ENERGY_J;

  return { thermalPowerW, reactionsPerSecond: reactionsPerDay / SECONDS_PER_DAY, uraniumKgPerDay: reactionsPerDay * URANIUM_235_NUCLEUS_KG };
};

/** The graph reader plots five half-lives, so a marker beyond that is off the graph. */
export const GRAPH_HALF_LIVES = 5;

export const graphTimeLimit = (halfLife: number) => GRAPH_HALF_LIVES * halfLife;

/** Keeps the marker on the plot when the half-life slider is lowered under it. */
export const clampGraphTime = (time: number, halfLife: number) => Math.min(time, graphTimeLimit(halfLife));
