import { fmt } from '../../../simulation/format';
import { GRAVITY } from './signed';

export const PLANK_LENGTH = 4;
const TIPPING_BELOW = -0.01;
const OVERHANG_MARGIN = 0.01;
const MIN_FORCE_SHOWN = 0.5;

const oneDecimal = (value: number, showPlus = false) => `${showPlus && value > 0 ? '+' : ''}${value.toFixed(1)}`.replace('-', '−');

/** Torques about support A balance the cargo and plank weights, which gives the support forces. */
export const supportForces = (plankMass: number, supportB: number, cargoMass: number, cargoAt: number) => {
  const plankWeight = plankMass * GRAVITY;
  const cargoWeight = cargoMass * GRAVITY;
  const clockwise = plankWeight * (PLANK_LENGTH / 2) + cargoWeight * cargoAt;
  const forceB = clockwise / supportB;
  const forceA = plankWeight + cargoWeight - forceB;

  return { plankWeight, cargoWeight, clockwise, forceB, forceA, totalWeight: plankWeight + cargoWeight, tips: forceA < TIPPING_BELOW };
};

/** A uniform plank rests on a bench edge (the pivot) and sticks out by `overhang` m; the load sits `loadAt` m beyond the edge. Needs overhang < plankLength / 2 so the plank's centre is over the bench. */
export const overhangTorques = (plankMass: number, plankLength: number, overhang: number, loadMass: number, loadAt: number) => {
  const plankWeight = plankMass * GRAVITY;
  const loadWeight = loadMass * GRAVITY;
  const centreArm = plankLength / 2 - overhang;
  const anticlockwise = plankWeight * centreArm;
  const clockwise = loadWeight * loadAt;

  return { plankWeight, loadWeight, centreArm, anticlockwise, clockwise, tippingDistance: (plankMass * centreArm) / loadMass, tips: clockwise > anticlockwise };
};

export type OverhangTorques = ReturnType<typeof overhangTorques>;

/** TeX lines (in `$...$`) for the exam working: both torques about the edge, then the tipping distance. */
export const overhangWorking = ({ plankWeight, loadWeight, centreArm, clockwise, anticlockwise, tippingDistance }: OverhangTorques, loadAt: number) => [
  `Clockwise torque $= F d = ${fmt(loadWeight)} \\times ${fmt(loadAt)} = ${fmt(clockwise)}$ N m`,
  `Anticlockwise torque $= F x_{\\text{cm}} = ${fmt(plankWeight)} \\times ${fmt(centreArm)} = ${fmt(anticlockwise)}$ N m`,
  `$d_{\\max} = \\dfrac{M g\\, x_{\\text{cm}}}{m g} = \\dfrac{${fmt(plankWeight)} \\times ${fmt(centreArm)}}{${fmt(loadWeight)}} = ${fmt(tippingDistance)}$ m`,
];

export const isForceShown =(force: number) => force > MIN_FORCE_SHOWN;

export type Supports = ReturnType<typeof supportForces>;

export const torqueNote = (supports: Supports, supportB: number, cargoAt: number) => {
  const { tips, plankWeight, cargoWeight, clockwise, forceA, forceB, totalWeight } = supports;
  if (tips) {
    return `Tipping. With support A lifted, B is the only pivot. The cargo's torque about B (${fmt(cargoWeight)} × ${oneDecimal(cargoAt - supportB, false)} = ${fmt(cargoWeight * (cargoAt - supportB))} N m) is bigger than the plank's opposing torque (${fmt(plankWeight)} × ${oneDecimal(supportB - PLANK_LENGTH / 2, false)} = ${fmt(plankWeight * Math.max(0, supportB - PLANK_LENGTH / 2))} N m), so nothing can balance it.`;
  }
  const base = `Torques about A: F_B × ${supportB.toFixed(1)} = ${fmt(plankWeight)} × 2.0 + ${fmt(cargoWeight)} × ${cargoAt.toFixed(1)} = ${fmt(clockwise)} N m, so F_B = ${fmt(forceB)} N. Forces balance, so F_A = ${fmt(totalWeight)} − ${fmt(forceB)} = ${fmt(forceA)} N.`;

  return cargoAt > supportB + OVERHANG_MARGIN ? `${base} The cargo overhangs B: its torque about B works against the plank's, and F_A shrinks as the cargo moves out.` : base;
};
