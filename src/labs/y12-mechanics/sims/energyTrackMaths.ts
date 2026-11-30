import { fmt } from '../../../simulation/format';
import { GRAVITY } from './signed';

export const TRACK_HEIGHT = 12;
export const TRACK_HALF_WIDTH = 12;
const SUBSTEPS = 30;
const STILL_SPEED = 1e-6;
const SLOW_SPEED = 0.05;
const FRICTION_PER_STEP = 0.01;

export type Phase = 'ready' | 'run' | 'done';
export type Cart = {
  readonly mass: number;
  readonly height: number;
  readonly friction: number;
  x: number;
  /** Speed along the track, positive to the right. */
  u: number;
  heat: number;
  readonly energy: number;
  phase: Phase;
  bottomSpeed: number | null;
};

export const trackHeightAt = (x: number) => TRACK_HEIGHT * (x / TRACK_HALF_WIDTH) ** 2;
export const trackSlope = (x: number) => (2 * TRACK_HEIGHT * x) / (TRACK_HALF_WIDTH * TRACK_HALF_WIDTH);

/** The friction force for a slider setting from 0 to 10. */
export const frictionForce = (setting: number, mass: number) => setting * FRICTION_PER_STEP * mass * GRAVITY;

export const frictionText = (setting: number, mass: number) => (setting === 0 ? 'none' : `F = ${fmt(frictionForce(setting, mass), 2)} N`);

export const newCart = (mass: number, height: number, frictionSetting: number): Cart => ({
  mass,
  height,
  friction: frictionForce(frictionSetting, mass),
  x: -TRACK_HALF_WIDTH * Math.sqrt(height / TRACK_HEIGHT),
  u: 0,
  heat: 0,
  energy: mass * GRAVITY * height,
  phase: 'ready',
  bottomSpeed: null,
});

/** Moves the cart along the track, turning energy into heat against friction. Changes the cart in place. */
export const advanceCart = (cart: Cart, dt: number) => {
  const h = dt / SUBSTEPS;
  const drag = cart.friction / cart.mass;
  for (let i = 0; i < SUBSTEPS; i++) {
    const slope = trackSlope(cart.x);
    const cosine = 1 / Math.sqrt(1 + slope * slope);
    const along = GRAVITY * slope * cosine;
    if (Math.abs(cart.u) < STILL_SPEED && Math.abs(along) <= drag) {
      cart.u = 0;
      if (cart.friction > 0) cart.phase = 'done';

      return;
    }
    const acceleration = -along - (cart.u !== 0 ? Math.sign(cart.u) * drag : Math.sign(-along) * drag);
    let next = cart.u + acceleration * h;
    if (cart.u !== 0 && Math.sign(next) !== Math.sign(cart.u) && Math.abs(along) <= drag) next = 0;
    const average = (cart.u + next) / 2;
    const before = cart.x;
    cart.x += average * cosine * h;
    cart.heat += cart.friction * Math.abs(average) * h;
    cart.u = next;
    const kinetic = cart.energy - cart.heat - cart.mass * GRAVITY * trackHeightAt(cart.x);
    if (Math.abs(cart.u) > SLOW_SPEED && kinetic > 0) cart.u = Math.sign(cart.u) * Math.sqrt((2 * kinetic) / cart.mass);
    if (before < 0 !== cart.x < 0 && cart.bottomSpeed === null) cart.bottomSpeed = Math.abs(cart.u);
  }
};

export const energiesOf = (cart: Cart) => {
  const potential = cart.mass * GRAVITY * trackHeightAt(cart.x);

  return { potential, kinetic: Math.max(0, cart.energy - cart.heat - potential), heat: cart.heat };
};

export const predictedSpeed = (height: number) => Math.sqrt(2 * GRAVITY * height);

export const phaseHud = (phase: Phase) => (phase === 'ready' ? 'READY' : phase === 'run' ? 'ROLLING · ENERGY CONSERVED' : 'STOPPED');

export const trackNote = (cart: Cart) => {
  const total = fmt(cart.energy);
  const isFree = cart.friction === 0;
  if (cart.phase === 'ready') {
    return isFree
      ? 'Release the cart. With no friction it should rise to exactly its release height on the other side.'
      : 'Release the cart. Friction will transform some energy into heat on every pass, so each swing will be lower.';
  }
  if (cart.phase === 'run') {
    const base = isFree
      ? `No friction: $E_{p} + E_{k}$ stays at ${total} J and the cart returns to its release height.`
      : `Friction transforms energy into heat on every pass, so each swing is lower. The total, $E_{p} + E_{k}$ + heat, is still ${total} J.`;
    const first = cart.bottomSpeed === null ? '' : ` Speed at the first pass through the bottom: ${fmt(cart.bottomSpeed)} m s⁻¹ ($\\sqrt{2gh}$ predicts ${fmt(predictedSpeed(cart.height))} m s⁻¹ without friction).`;

    return base + first;
  }

  return `The cart has stopped. Of the ${total} J it started with, ${fmt(cart.heat)} J is now heat and ${fmt(energiesOf(cart).potential)} J is still gravitational potential energy where it came to rest.`;
};
