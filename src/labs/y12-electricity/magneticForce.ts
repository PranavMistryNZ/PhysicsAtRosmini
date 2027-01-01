import { ELECTRON_CHARGE_C, ELECTRON_MASS_KG, PROTON_MASS_KG, type Particle } from './plates';

export type Mode = 'wire' | 'charge';
export type CurrentDirection = 'right' | 'left';

export const MODE_OPTIONS: readonly { readonly value: Mode; readonly label: string }[] = [
  { value: 'wire', label: 'Current in a wire' },
  { value: 'charge', label: 'Moving charge' },
];

export const FIELD_DIRECTION_OPTIONS: readonly { readonly value: string; readonly label: string }[] = [
  { value: 'in', label: 'Field into the page ⊗' },
  { value: 'out', label: 'Field out of the page ⊙' },
];

export const CURRENT_DIRECTION_OPTIONS: readonly { readonly value: CurrentDirection; readonly label: string }[] = [
  { value: 'right', label: 'Current to the right →' },
  { value: 'left', label: '← Current to the left' },
];

export const PARTICLE_OPTIONS: readonly { readonly value: Particle; readonly label: string }[] = [
  { value: 'electron', label: 'Electron' },
  { value: 'proton', label: 'Proton' },
];

export const isMode = (value: string): value is Mode => MODE_OPTIONS.some((option) => option.value === value);
export const isCurrentDirection = (value: string): value is CurrentDirection => CURRENT_DIRECTION_OPTIONS.some((option) => option.value === value);
export const isParticle = (value: string): value is Particle => PARTICLE_OPTIONS.some((option) => option.value === value);

export const MIN_FIELD_T = 0.05;
export const MAX_FIELD_T = 1;
export const MIN_CURRENT_A = 0.5;
export const MAX_CURRENT_A = 10;
export const MIN_LENGTH_M = 0.05;
export const MAX_LENGTH_M = 0.5;
export const MIN_SPEED_MEGA = 0.5;
export const MAX_SPEED_MEGA = 10;
export const MIN_CHARGE_FIELD_MT = 0.05;
export const MAX_CHARGE_FIELD_MT = 1;

const MEGA = 1e6;
const MILLI = 1e-3;

/** `angleDeg` is the angle between the wire (its current) and the field: only the part of B at right angles to the wire, B sin θ, pushes. */
export const wireForce = (fieldT: number, amps: number, lengthM: number, angleDeg = 90) => fieldT * Math.sin((angleDeg * Math.PI) / 180) * amps * lengthM;

/** The speed is in millions of metres per second and the field in millitesla, as on the sliders. */
export const chargeReadings = (fieldMilliTesla: number, speedMega: number, particle: Particle) => {
  const fieldT = fieldMilliTesla * MILLI;
  const speed = speedMega * MEGA;
  const mass = particle === 'electron' ? ELECTRON_MASS_KG : PROTON_MASS_KG;

  return { fieldT, speed, force: fieldT * ELECTRON_CHARGE_C * speed, radius: (mass * speed) / (ELECTRON_CHARGE_C * fieldT) };
};

/** Whether the force points up the page, from the slap rule. */
export const forcePointsUp = (mode: Mode, isFieldIntoPage: boolean, currentDirection: CurrentDirection, particle: Particle) => {
  const sign = mode === 'wire' ? (currentDirection === 'right' ? 1 : -1) : particle === 'proton' ? 1 : -1;

  return sign * (isFieldIntoPage ? 1 : -1) > 0;
};
