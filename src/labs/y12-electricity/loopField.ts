export const LOOP_WIDTH = 0.12;
export const FIELD_START = 0.33;
export const FIELD_END = 0.67;
export const START_POSITION = 0.02;
export const MAX_POSITION = 1 - LOOP_WIDTH;
export const LOOP_OHMS = 2;

export const MIN_FIELD_T = 0.1;
export const MAX_FIELD_T = 1;
export const MIN_SPEED = 0.05;
export const MAX_SPEED = 0.3;
export const MIN_LENGTH_M = 0.05;
export const MAX_LENGTH_M = 0.2;

export type LoopState = 'OUTSIDE' | 'ENTERING' | 'LEAVING' | 'FULLY INSIDE';

const isInField = (position: number) => position > FIELD_START && position < FIELD_END;

/** The loop's left edge is at position, as a fraction of the canvas width, moving at speed (metres per second). */
export const loopReadings = (position: number, speed: number, fieldT: number, lengthM: number, isFieldIntoPage: boolean) => {
  const isLeadingIn = isInField(position + LOOP_WIDTH);
  const isTrailingIn = isInField(position);
  const volts = fieldT * lengthM * speed * (Number(isLeadingIn) - Number(isTrailingIn));
  const amps = volts / LOOP_OHMS;
  const state: LoopState = isLeadingIn && isTrailingIn ? 'FULLY INSIDE' : isLeadingIn ? 'ENTERING' : isTrailingIn ? 'LEAVING' : 'OUTSIDE';

  return { volts, amps, force: fieldT * Math.abs(amps) * lengthM, state, isAnticlockwise: volts > 0 === isFieldIntoPage };
};
