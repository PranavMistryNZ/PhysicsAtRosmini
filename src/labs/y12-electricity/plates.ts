export const ELECTRON_CHARGE_C = 1.6e-19;
export const ELECTRON_MASS_KG = 9.11e-31;
export const PROTON_MASS_KG = 1.67e-27;

export type Particle = 'electron' | 'proton';

export const MIN_PLATE_VOLTS = 50;
export const MAX_PLATE_VOLTS = 5000;
export const MIN_GAP_MM = 2;
export const MAX_GAP_MM = 50;

const MM_PER_M = 1000;

export const plateReadings = (volts: number, gapMm: number, particle: Particle) => {
  const gap = gapMm / MM_PER_M;
  const field = volts / gap;
  const mass = particle === 'electron' ? ELECTRON_MASS_KG : PROTON_MASS_KG;
  const force = field * ELECTRON_CHARGE_C;
  const energy = force * gap;
  const speed = Math.sqrt((2 * energy) / mass);
  const acceleration = force / mass;
  const crossingSeconds = Math.sqrt((2 * gap) / acceleration);

  return { gap, field, mass, force, energy, speed, acceleration, crossingSeconds };
};
