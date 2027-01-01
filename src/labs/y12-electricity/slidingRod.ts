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

/**
 * `open`: the rod moves but the switch is open. `closed`: the switch is closed and the rails and bulb stay still.
 * `moving`: the whole closed circuit moves through the field with the rod.
 */
export type RodStage = 'open' | 'closed' | 'moving';

export const STAGE_OPTIONS: readonly (readonly [RodStage, string])[] = [
  ['open', '1 · Switch open'],
  ['closed', '2 · Switch closed'],
  ['moving', '3 · Whole circuit moves'],
];

/**
 * `volts` is the voltage across the moving rod. `loopVolts` is the total round the circuit: with the switch open there is no
 * circuit, and when the whole circuit moves its far side has the same voltage induced the other way round the loop.
 */
export const rodReadings = (fieldT: number, speed: number, lengthM: number, ohms: number, stage: RodStage = 'closed') => {
  const volts = fieldT * speed * lengthM;
  const loopVolts = stage === 'closed' ? volts : 0;
  const amps = loopVolts / ohms;

  return { volts, loopVolts, amps, force: fieldT * amps * lengthM, power: loopVolts * amps };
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

/** Keeps a dragged rod on the part of the rails it can reach. */
export const clampRod = (position: number) => Math.min(REST_END, Math.max(REST_START, position));

/** The speed in m/s and direction of a hand that moved the rod between two positions in `seconds`, at most MAX_SPEED. */
export const handMotion = (from: number, to: number, seconds: number) => {
  const speed = seconds > 0 ? Math.abs(to - from) / seconds / SLOWDOWN : 0;

  return { speed: Math.min(MAX_SPEED, speed), isPushedRight: to >= from };
};
