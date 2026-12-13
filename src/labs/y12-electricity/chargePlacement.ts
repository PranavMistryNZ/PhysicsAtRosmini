import { DEFAULT_DROP_MASS, GRAVITY, MASS_UNIT_KG } from './millikan';
import { ELECTRON_CHARGE_C, ELECTRON_MASS_KG, PROTON_MASS_KG } from './plates';

export type ParticleId = 'proton' | 'electron' | 'alpha' | 'drop';

export type ChargedParticle = {
  readonly id: ParticleId;
  readonly label: string;
  /** Signed, in coulombs. For the oil drop this is the charge of one extra electron. */
  readonly chargeC: number;
  readonly massKg: number;
};

export const ALPHA_MASS_KG = 6.64e-27;

export const PARTICLES: Readonly<Record<ParticleId, ChargedParticle>> = {
  proton: { id: 'proton', label: 'Proton', chargeC: ELECTRON_CHARGE_C, massKg: PROTON_MASS_KG },
  electron: { id: 'electron', label: 'Electron', chargeC: -ELECTRON_CHARGE_C, massKg: ELECTRON_MASS_KG },
  alpha: { id: 'alpha', label: 'Alpha particle', chargeC: 2 * ELECTRON_CHARGE_C, massKg: ALPHA_MASS_KG },
  drop: { id: 'drop', label: 'Oil drop', chargeC: -ELECTRON_CHARGE_C, massKg: DEFAULT_DROP_MASS * MASS_UNIT_KG },
};

/** The highest and lowest places the charge can be, as a fraction of the gap up from the bottom plate. Arrows are kept short enough to stay inside the gap from here. */
export const MIN_HEIGHT = 0.25;
export const MAX_HEIGHT = 0.75;

/** Where the charge can be put without dragging. x is a fraction of the way across the plates; the points differ in both so their arrows never meet. */
export const MARKED_POINTS = [
  { label: 'P', x: 0.2, height: MAX_HEIGHT },
  { label: 'Q', x: 0.5, height: 0.5 },
  { label: 'R', x: 0.8, height: MIN_HEIGHT },
] as const;

export const fieldStrength = (volts: number, gapM: number) => volts / gapM;

/** Only the oil drop carries a chosen number of extra electrons. */
export const chargeOf = (id: ParticleId, electrons = 1) => PARTICLES[id].chargeC * (id === 'drop' ? electrons : 1);

/** Signed along the field: positive points from the + plate to the - plate. The charge's position does not appear, because the field is uniform. */
export const forceOn = (id: ParticleId, volts: number, gapM: number, electrons = 1) => chargeOf(id, electrons) * fieldStrength(volts, gapM);

export const weightOf = (id: ParticleId) => PARTICLES[id].massKg * GRAVITY;

/** Energy of a released charge once it has covered this fraction of its distance: Ep falls by exactly as much as Ek rises, so the total stays the same. */
export const energySplit = (totalEnergyJ: number, fractionTravelled: number) => ({ potential: totalEnergyJ * (1 - fractionTravelled), kinetic: totalEnergyJ * fractionTravelled });

/** How far a charge released at this height travels before it reaches a plate: down for a positive charge, up for a negative one. */
export const distanceToPlate = (id: ParticleId, height: number, gapM: number) => (chargeOf(id) > 0 ? height : 1 - height) * gapM;

/** From rest, ignoring weight: W = Eqx, then the speed and time follow from constant acceleration. */
export const releaseReadings = (id: ParticleId, volts: number, gapM: number, distanceM: number) => {
  const force = Math.abs(forceOn(id, volts, gapM));
  const { massKg } = PARTICLES[id];
  const energy = force * distanceM;

  return { energy, speed: Math.sqrt((2 * energy) / massKg), seconds: Math.sqrt((2 * distanceM * massKg) / force) };
};
