import { fmt } from '../../../simulation/format';
import { GRAVITY } from './signed';

export const PLANK_LENGTH = 5;
export const PLANK_MASS = 20;
const MASSES = [20, 25, 30, 35, 40, 45, 50, 55, 60];
const BALANCE_TOLERANCE = 0.026;
const ATTEMPTS = 200;

export type Pair = { readonly m1: number; readonly d1: number; readonly m2: number };

/** Where the pivot sits, from the left end. The harder version has it off centre. */
export const pivotAt = (isHard: boolean) => (isHard ? 2 : PLANK_LENGTH / 2);

export const maxDistance = (isHard: boolean) => Number((PLANK_LENGTH - pivotAt(isHard) - 0.1).toFixed(2));

/** A pair of children whose balancing distance is a tidy number the right-hand slider can reach. */
export const newPair = (isHard: boolean, random: () => number = Math.random): Pair => {
  const pivot = pivotAt(isHard);
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const m1 = MASSES[Math.floor(random() * MASSES.length)] ?? 40;
    const m2 = MASSES[Math.floor(random() * MASSES.length)] ?? 30;
    const d1 = Math.round((0.6 + random() * (pivot - 0.8)) * 10) / 10;
    const plankTorque = isHard ? PLANK_MASS * (PLANK_LENGTH / 2 - pivot) : 0;
    const d2 = (m1 * d1 - plankTorque) / m2;
    if (m1 !== m2 && d2 > 0.3 && d2 < PLANK_LENGTH - pivot - 0.15 && Math.abs(d2 * 20 - Math.round(d2 * 20)) < 0.2) return { m1, d1, m2 };
  }

  return { m1: 40, d1: 1.2, m2: 30 };
};

export const torquesOf = (pair: Pair, rightDistance: number, isHard: boolean) => {
  const plankTorque = isHard ? PLANK_MASS * GRAVITY * (PLANK_LENGTH / 2 - pivotAt(isHard)) : 0;
  const anticlockwise = pair.m1 * GRAVITY * pair.d1;
  const clockwise = pair.m2 * GRAVITY * rightDistance + plankTorque;
  const net = clockwise - anticlockwise;

  return { anticlockwise, clockwise, plankTorque, net, isBalanced: Math.abs(net) <= pair.m2 * GRAVITY * BALANCE_TOLERANCE };
};

export const seesawNote = (torques: ReturnType<typeof torquesOf>, isHard: boolean) => {
  const { anticlockwise, clockwise, plankTorque, net, isBalanced } = torques;
  if (isBalanced) {
    const plank = isHard ? ` The plank's own weight, acting at its centre 0.5 m right of the pivot, adds a clockwise torque of ${fmt(plankTorque)} N m.` : '';

    return `Balanced: anticlockwise torque ${fmt(anticlockwise)} N m = clockwise torque ${fmt(clockwise)} N m.${plank}`;
  }
  const hint = isHard ? "Remember the plank's weight acts at its centre, not at the pivot." : `Move the child ${net > 0 ? 'closer to' : 'further from'} the pivot.`;

  return `Not balanced: the ${net > 0 ? 'clockwise' : 'anticlockwise'} torque is ${fmt(Math.abs(net))} N m bigger, so the seesaw tips ${net > 0 ? 'to the right' : 'to the left'}. ${hint}`;
};
