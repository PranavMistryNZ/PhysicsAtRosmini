import { fmt } from '../../../simulation/format';
import { GRAVITY } from './signed';

export type Surface = 'ice' | 'wood' | 'carpet';

export const FRICTION: Readonly<Record<Surface, number>> = { ice: 0.03, wood: 0.25, carpet: 0.5 };
export const RUN_SECONDS = 12;
const STEPS_PER_FRAME = 8;
const AT_REST = 1e-9;

/** Friction opposes the push up to its limit mu m g, then stays at the limit while the box slides. */
export const forcesOn = (mass: number, push: number, surface: Surface, speed: number) => {
  const limit = FRICTION[surface] * mass * GRAVITY;
  const friction = speed <= AT_REST && push <= limit ? push : limit;

  return { friction, net: push - friction, limit };
};

export const accelerationOf = (mass: number, push: number, surface: Surface, speed: number) => {
  const { net, limit } = forcesOn(mass, push, surface, speed);

  return speed <= AT_REST && push <= limit ? 0 : net / mass;
};

/** Advances speed and distance by `dt` seconds in small steps. The box never runs backwards. */
export const advanceBox = (mass: number, push: number, surface: Surface, speed: number, distance: number, dt: number) => {
  const h = dt / STEPS_PER_FRAME;
  let v = speed;
  let x = distance;
  for (let i = 0; i < STEPS_PER_FRAME; i++) {
    v = Math.max(0, v + (forcesOn(mass, push, surface, v).net / mass) * h);
    x += v * h;
  }

  return { speed: v, distance: x };
};

/** The sentence under the lab, with `$..$` maths. */
export const newtonNote = (mass: number, push: number, surface: Surface, speed: number, friction: number, net: number) => {
  const { limit } = forcesOn(mass, push, surface, 0);
  if (push <= limit && speed <= AT_REST) {
    return `The push (${push} N) is no bigger than the most friction the surface can give ($\\mu mg = ${fmt(limit, 3)}$ N). Friction matches the push exactly, so $F_{\\text{net}} = 0$ and the box does not move.`;
  }

  return `$F_{\\text{net}} = F - f = ${push} - ${fmt(friction, 3)} = ${fmt(net, 3)}\\,\\mathrm{N}$, so $a = \\frac{F_{\\text{net}}}{m} = \\frac{${fmt(net, 3)}}{${mass}} = ${fmt(net / mass, 3)}\\,\\mathrm{m\\,s^{-2}}$. Constant net force means constant acceleration.`;
};
