import { GRAVITY } from './signed';

/** A mass hanging at rest: the spring force balances the weight, so kx = mg. */
export const hangingSpring = (stiffness: number, mass: number) => {
  const force = mass * GRAVITY;
  const extension = force / stiffness;

  return { force, extension, energy: 0.5 * stiffness * extension * extension };
};
