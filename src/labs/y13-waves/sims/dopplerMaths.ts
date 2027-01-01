import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';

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

/** Exam working for observer A: the apparent wavelength and frequency from the source speed along the line of sight. */
export const dopplerWorking = (frequency: number, soundSpeed: number, sourceSpeed: number, towards: number): WorkingStep[] => {
  const shift = shiftOf(towards, sourceSpeed);
  const alongLine = shift === 'unchanged' ? 0 : towards;
  const speed = Math.abs(alongLine);
  const wavelength = wavelengthOf(frequency, soundSpeed);
  const apparentWavelength = alongLine < 0 ? wavelengthBehind(frequency, soundSpeed, speed) : wavelengthAhead(frequency, soundSpeed, speed);
  const heard = dopplerAhead(frequency, soundSpeed, alongLine);
  const sign = shift === 'higher' ? '-' : '+';
  const motion = shift === 'higher' ? 'approaching' : 'receding';
  const v = texNumber(soundSpeed, 3);
  const f = texNumber(frequency, 3);
  const vs = texNumber(speed, 3);
  const apparent = texNumber(apparentWavelength, 3);
  const result = texNumber(heard, 4);
  const emitted: WorkingStep = { title: 'Emitted wavelength', text: `Working for observer A (observer 1). $\\lambda = \\frac{v}{f} = \\frac{${v}}{${f}} = ${texNumber(wavelength, 3)}$ m.` };
  const observed: WorkingStep = { title: 'Observed frequency', text: `$f' = \\frac{v}{\\lambda'} = \\frac{${v}}{${apparent}} = ${result}$ Hz.` };

  if (shift === 'unchanged') {
    return [
      emitted,
      { title: 'Source speed along the line of sight', text: 'Only the part of the source velocity along the line to the observer changes the wavelength (in circle mode it changes with position). Here the source is stopped or moving across that line, so $v_s \\approx 0$.' },
      { title: 'Apparent wavelength', text: `With $v_s \\approx 0$ the wavefronts stay evenly spaced: $\\lambda' = \\lambda = ${apparent}$ m.` },
      observed,
      { title: 'Check with the formula', text: `$f' = \\frac{f v}{v - v_s} = \\frac{${f} \\times ${v}}{${v} - 0} = ${result}$ Hz.` },
      { title: 'Sense check', text: "No motion along the line of sight, so $f' = f$. Exam trap: a moving source does not always change the pitch." },
    ];
  }

  return [
    emitted,
    {
      title: 'Source speed along the line of sight',
      text: `Only the part of the source velocity along the line to the observer counts, not the full speed (in circle mode it changes with position). Here the source is ${motion}: $v_s = ${vs}$ m s$^{-1}$.`,
    },
    { title: 'Apparent wavelength', text: `The source is ${motion}, so use $${sign}$: $\\lambda' = \\frac{v ${sign} v_s}{f} = \\frac{${v} ${sign} ${vs}}{${f}} = ${apparent}$ m.` },
    observed,
    { title: 'Check with the formula', text: `$f' = \\frac{f v}{v ${sign} v_s} = \\frac{${f} \\times ${v}}{${v} ${sign} ${vs}} = ${result}$ Hz.` },
    {
      title: 'Sense check',
      text:
        shift === 'higher'
          ? "Approaching, so the wavefronts bunch up: $\\lambda' < \\lambda$ and $f' > f$. The answer is higher, as it should be."
          : "Receding, so the wavefronts spread out: $\\lambda' > \\lambda$ and $f' < f$. The answer is lower, as it should be.",
    },
  ];
};
