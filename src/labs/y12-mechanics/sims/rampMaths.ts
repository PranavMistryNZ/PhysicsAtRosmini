import { fmt } from '../../../simulation/format';
import { GRAVITY } from './signed';

export const SLOPE_LENGTH = 3;
const SLIDE_MARGIN = 1e-9;

/** The weight split along and into the slope, and the friction that results. */
export const rampForces = (mass: number, angleDegrees: number, friction: number) => {
  const angle = (angleDegrees * Math.PI) / 180;
  const weight = mass * GRAVITY;
  const along = weight * Math.sin(angle);
  const into = weight * Math.cos(angle);
  const limit = friction * into;
  const slides = along > limit + SLIDE_MARGIN;
  const held = slides ? limit : along;
  const net = along - held;

  return { angle, weight, along, into, limit, slides, friction: held, net, acceleration: net / mass };
};

/** The sentence under the lab, with `$..$` maths. */
export const rampNote = (forces: ReturnType<typeof rampForces>) => {
  const { slides, along, friction, net, acceleration, limit } = forces;
  if (!slides) {
    return `The part of the weight pulling it down the slope (${fmt(along, 3)} N) is smaller than the most friction available ($\\mu N = ${fmt(limit, 3)}$ N), so friction equals ${fmt(along, 3)} N and the net force is zero. Increase the angle or lower μ until it slides.`;
  }

  return `Along the slope: $F_{\\text{net}} = mg\\sin\\theta - \\mu mg\\cos\\theta = ${fmt(along, 3)} - ${fmt(friction, 3)} = ${fmt(net, 3)}\\,\\mathrm{N}$, so $a = ${fmt(acceleration, 3)}\\,\\mathrm{m\\,s^{-2}}$ down the slope. Perpendicular to the slope the forces balance: $N = mg\\cos\\theta$.`;
};
