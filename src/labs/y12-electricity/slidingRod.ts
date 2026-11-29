export const MIN_FIELD_T = 0.05;
export const MAX_FIELD_T = 1.5;
export const MIN_SPEED = 0;
export const MAX_SPEED = 5;
export const MIN_LENGTH_M = 0.1;
export const MAX_LENGTH_M = 0.6;
export const MIN_OHMS = 0.5;
export const MAX_OHMS = 10;

export const FIELD_DIRECTION_OPTIONS: readonly { readonly value: string; readonly label: string }[] = [
  { value: 'in', label: 'Field into the page ⊗' },
  { value: 'out', label: 'Field out of the page ⊙' },
];

export const PUSH_DIRECTION_OPTIONS: readonly { readonly value: string; readonly label: string }[] = [
  { value: 'right', label: 'Push right →' },
  { value: 'left', label: '← Push left' },
];

export const rodReadings = (fieldT: number, speed: number, lengthM: number, ohms: number) => {
  const volts = fieldT * speed * lengthM;
  const amps = volts / ohms;

  return { volts, amps, force: fieldT * amps * lengthM, power: volts * amps };
};

/** Whether conventional current runs up the rod, from the slap rule. */
export const currentIsUp = (isFieldIntoPage: boolean, isPushedRight: boolean) => (isFieldIntoPage ? isPushedRight : !isPushedRight);

const REST_START = 0.3;
const REST_END = 0.9;
const SLOWDOWN = 0.08;

/** The rod's position as a fraction of the canvas width. It wraps round so the demonstration keeps running. */
export const advanceRod = (position: number, isPushedRight: boolean, speed: number, seconds: number) => {
  const next = position + (isPushedRight ? 1 : -1) * speed * seconds * SLOWDOWN;
  if (next > REST_END) return REST_START;

  return next < REST_START ? REST_END : next;
};
