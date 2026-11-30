/** Source moving through still air: frequency and wavelength ahead of it and behind it. */
export type Direction = -1 | 0 | 1;

export const dopplerAhead = (frequency: number, soundSpeed: number, sourceSpeed: number) => (frequency * soundSpeed) / (soundSpeed - sourceSpeed);

export const dopplerBehind = (frequency: number, soundSpeed: number, sourceSpeed: number) => (frequency * soundSpeed) / (soundSpeed + sourceSpeed);

export const wavelengthAhead = (frequency: number, soundSpeed: number, sourceSpeed: number) => (soundSpeed - sourceSpeed) / frequency;

export const wavelengthBehind = (frequency: number, soundSpeed: number, sourceSpeed: number) => (soundSpeed + sourceSpeed) / frequency;

export const wavelengthOf = (frequency: number, soundSpeed: number) => soundSpeed / frequency;

/** Source speed and emitted frequency from the pitch heard approaching and receding. */
export const pairSolution = (approaching: number, receding: number, soundSpeed: number) => {
  const sourceSpeed = (soundSpeed * (approaching - receding)) / (approaching + receding);

  return { sourceSpeed, frequency: (approaching * (soundSpeed - sourceSpeed)) / soundSpeed };
};

/** Seconds between wavefronts on screen; the display spacing follows the frequency, not real units. */
export const emitPeriod = (frequency: number) => (0.37 * 500) / frequency;

export const WAVE_SPEED_UNITS = 1.5;
export const EDGE_MARGIN = 26;
export const STOP_RADIUS = 22;

/** Direction a click chooses: stop when on the source, otherwise head the way that was clicked. */
export const directionFromClick = (clickX: number, sourceX: number): Direction => (Math.abs(clickX - sourceX) <= STOP_RADIUS ? 0 : clickX < sourceX ? -1 : 1);

export const AHEAD_LABEL = 'AHEAD · higher f · shorter λ';
export const BEHIND_LABEL = 'BEHIND · lower f · longer λ';
export const SAME_LABEL = 'same f · same λ';
