import { fmt, nice } from '../../../simulation/format';
import { GRAVITY } from './signed';

export type Surface = 'ice' | 'wood' | 'carpet';

export const FRICTION: Readonly<Record<Surface, number>> = { ice: 0.03, wood: 0.25, carpet: 0.5 };
export const RUN_SECONDS = 12;
/** The push acts for this long, then the box is let go and slides on with only friction acting. */
export const PUSH_SECONDS = 3;
const STEPS_PER_FRAME = 8;
const AT_REST = 1e-9;
const AXIS_STEPS = 4;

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

/** The push acting at `time` seconds into a run. */
export const pushAt = (push: number, time: number) => (time < PUSH_SECONDS ? push : 0);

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

/** The two straight parts of the v-t graph: speeding up while pushed, then slowing down under friction alone. */
export const runPhases = (mass: number, push: number, surface: Surface) => {
  const speedingUp = accelerationOf(mass, push, surface, 0);
  const slowingDown = -FRICTION[surface] * GRAVITY;
  const topSpeed = speedingUp * PUSH_SECONDS;

  return { speedingUp, slowingDown, topSpeed, stopTime: PUSH_SECONDS + topSpeed / -slowingDown };
};

/** Fixed graph scales for a whole run, so the lines keep their true slope as they are drawn. */
export const graphScales = (mass: number, push: number, surface: Surface) => {
  const { speedingUp, slowingDown, topSpeed } = runPhases(mass, push, surface);
  const speedStep = nice(Math.max(topSpeed, 1) / AXIS_STEPS);
  const accelerationStep = nice(Math.max(speedingUp - slowingDown, 1) / AXIS_STEPS);

  return {
    speed: { min: 0, max: Math.ceil(topSpeed / speedStep) * speedStep || speedStep * AXIS_STEPS, step: speedStep },
    acceleration: {
      min: Math.floor(slowingDown / accelerationStep) * accelerationStep,
      max: Math.max(Math.ceil(speedingUp / accelerationStep), 1) * accelerationStep,
      step: accelerationStep,
    },
  };
};

/** The sentence under the lab, with `$..$` maths. */
export const newtonNote = (mass: number, push: number, surface: Surface) => {
  const { limit } = forcesOn(mass, push, surface, 0);
  if (push <= limit) {
    return `The push (${push} N) is no bigger than the most friction the surface can give ($\\mu mg = ${fmt(limit, 3)}$ N). Friction matches the push exactly, so $F_{\\text{net}} = 0$ and the box does not move.`;
  }

  const { speedingUp, slowingDown } = runPhases(mass, push, surface);
  const pushed = `While pushed: $F_{\\text{net}} = F - f = ${push} - ${fmt(limit, 3)} = ${fmt(push - limit, 3)}\\,\\mathrm{N}$, so $a = \\frac{F_{\\text{net}}}{m} = \\frac{${fmt(push - limit, 3)}}{${mass}} = ${fmt(speedingUp, 3)}\\,\\mathrm{m\\,s^{-2}}$.`;
  const letGo = `After ${PUSH_SECONDS} s the push stops: $F_{\\text{net}} = -f = -${fmt(limit, 3)}\\,\\mathrm{N}$, so $a = ${fmt(slowingDown, 3)}\\,\\mathrm{m\\,s^{-2}}$ until the box stops.`;

  return `${pushed} ${letGo} Each constant net force gives a constant acceleration: a straight v–t line whose gradient is $a$.`;
};
