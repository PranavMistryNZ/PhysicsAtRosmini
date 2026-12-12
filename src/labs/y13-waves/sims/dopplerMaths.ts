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

export type Vector = { readonly x: number; readonly y: number };

/** Part of the source velocity along the line from the source to the observer; negative when moving away. */
export const speedTowards = (velocity: Vector, source: Vector, observer: Vector) => {
  const dx = observer.x - source.x;
  const dy = observer.y - source.y;
  const distance = Math.hypot(dx, dy);

  return distance === 0 ? 0 : (velocity.x * dx + velocity.y * dy) / distance;
};

/** Frequency an observer hears for the source position and velocity at the moment of emission. */
export const heardFrequency = (frequency: number, soundSpeed: number, velocity: Vector, source: Vector, observer: Vector) =>
  dopplerAhead(frequency, soundSpeed, speedTowards(velocity, source, observer));

export type Shift = 'higher' | 'lower' | 'unchanged';

/** Below this fraction of the source speed along the line of sight, the motion counts as across it. */
const ACROSS_FRACTION = 0.03;

export const shiftOf = (towards: number, sourceSpeed: number): Shift => {
  if (Math.abs(towards) < ACROSS_FRACTION * sourceSpeed || sourceSpeed === 0) return 'unchanged';

  return towards > 0 ? 'higher' : 'lower';
};

export const circlePoint = (centre: Vector, radius: number, angle: number): Vector => ({
  x: centre.x + radius * Math.cos(angle),
  y: centre.y + radius * Math.sin(angle),
});

/** Velocity of a source going round a circle at the angle given; always at right angles to the radius. */
export const circleVelocity = (speed: number, angle: number): Vector => ({ x: -speed * Math.sin(angle), y: speed * Math.cos(angle) });

/** Fastest source the simulation allows, as a fraction of the wave speed (supersonic sources are out of scope). */
export const MAX_SPEED_FRACTION = 0.95;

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
