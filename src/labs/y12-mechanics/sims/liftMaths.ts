import { fmt } from '../../../simulation/format';
import { GRAVITY } from './signed';

export type Trip = 'up' | 'down' | 'snap';
export type Guess = 'more' | 'same' | 'less';

type Leg = readonly [seconds: number, acceleration: number];

const EMERGENCY_BRAKE = 13.4;
const STILL = 0.01;
const MOVING = 0.05;

export const TRIPS: Readonly<Record<Trip, { readonly startHeight: number; readonly legs: readonly Leg[] }>> = {
  up: { startHeight: 0, legs: [[2, 1.5], [6, 0], [2, -1.5]] },
  down: { startHeight: 24, legs: [[2, -1.5], [6, 0], [2, 1.5]] },
  snap: { startHeight: 27, legs: [[0.8, 0], [1.3, -GRAVITY], [0.95, EMERGENCY_BRAKE], [0.8, 0]] },
};
export const SNAP_HOLD_SECONDS = 0.8;

export const tripDuration = (trip: Trip) => TRIPS[trip].legs.reduce((total, [seconds]) => total + seconds, 0);

/** Height, velocity (up +) and acceleration of the lift `time` seconds into the trip. */
export const liftAt = (trip: Trip, time: number) => {
  const { startHeight, legs } = TRIPS[trip];
  let height = startHeight;
  let velocity = 0;
  let acceleration = 0;
  let elapsed = 0;
  for (const [seconds, legAcceleration] of legs) {
    const used = Math.min(seconds, Math.max(0, time - elapsed));
    height += velocity * used + 0.5 * legAcceleration * used * used;
    velocity += legAcceleration * used;
    if (time >= elapsed && time < elapsed + seconds) acceleration = legAcceleration;
    elapsed += seconds;
  }
  if (time >= elapsed) acceleration = 0;

  return { height, velocity: Math.abs(velocity) < 1e-9 ? 0 : velocity, acceleration };
};

/** What the scales push up with, and what they read in kg. */
export const scalesOf = (mass: number, acceleration: number) => {
  const support = Math.max(0, mass * (GRAVITY + acceleration));

  return { support, reading: support / GRAVITY };
};

export const guessLabels = (mass: number): Readonly<Record<Guess, string>> => ({ more: `more than ${mass} kg`, same: `${mass} kg`, less: `less than ${mass} kg` });

export const predictionPrompt = (trip: Trip) =>
  trip === 'snap' ? 'Predict: in free fall, the scales will read…' : `Predict: while the lift speeds up going ${trip}, the scales will read…`;

export const truthOf = (trip: Trip): Guess => (trip === 'up' ? 'more' : 'less');

export const verdictText = (trip: Trip, guess: Guess, reading: number) => {
  const reason =
    trip === 'up'
      ? 'Accelerating upwards needs a net upward force, so the support force must be bigger than your weight.'
      : trip === 'down'
        ? 'Accelerating downwards needs a net downward force, so the support force must be smaller than your weight.'
        : "In free fall you and the scales fall together with acceleration g, so the scales don't need to push on you at all.";

  return `${guess === truthOf(trip) ? 'Correct: ' : 'Not quite: '}it read ${fmt(reading, 3)} kg. ${reason}`;
};

/** The phase name and the sentence under the lab, with `$..$` maths. */
export const liftNote = (trip: Trip, time: number, mass: number, velocity: number, acceleration: number, support: number) => {
  const weight = mass * GRAVITY;
  const isMoving = Math.abs(velocity) > MOVING;
  if (acceleration > STILL) {
    const phase = isMoving || (trip === 'up' && time < 2) ? 'SPEEDING UP GOING UP' : 'SLOWING DOWN GOING DOWN';
    const note = `Accelerating upwards at ${fmt(acceleration)} m s⁻²: $F_{N} = m(g + a) = ${mass} \\times (9.8 + ${fmt(acceleration)}) = ${fmt(support)}\\,\\mathrm{N}$. You feel heavier.`;

    return trip === 'snap' ? { phase: 'EMERGENCY BRAKES', note: `The brakes give a large upward acceleration, so the scales read far more than your weight. ${note}` } : { phase, note };
  }
  if (acceleration < -STILL) {
    if (Math.abs(acceleration + GRAVITY) < STILL) {
      return { phase: 'FREE FALL', note: `Free fall: $a = -9.8\\,\\mathrm{m\\,s^{-2}}$, so $F_{N} = m(g + a) = 0$. The scales read zero and you feel weightless, but your weight is still ${fmt(weight)} N.` };
    }

    return {
      phase: isMoving && velocity > 0 ? 'SLOWING DOWN GOING UP' : 'SPEEDING UP GOING DOWN',
      note: `Accelerating downwards at ${fmt(-acceleration)} m s⁻²: $F_{N} = m(g + a) = ${mass} \\times (9.8 - ${fmt(-acceleration)}) = ${fmt(support)}\\,\\mathrm{N}$. You feel lighter.`,
    };
  }
  if (isMoving) {
    return { phase: 'CONSTANT VELOCITY', note: `Moving at a constant ${fmt(Math.abs(velocity))} m s⁻¹ ${velocity > 0 ? 'up' : 'down'}: $a = 0$, so the forces balance and the scales read your true mass, ${mass} kg. The direction of motion doesn't matter, only the acceleration.` };
  }

  return { phase: time > 0 ? 'STOPPED' : 'READY', note: `At rest: the support force equals your weight, ${fmt(weight)} N, so the scales read ${mass} kg.` };
};
