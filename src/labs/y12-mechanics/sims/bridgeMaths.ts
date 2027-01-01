import { fmt } from '../../../simulation/format';
import { GRAVITY } from './signed';

export const BRIDGE_LENGTH = 20;

export const kilonewtons = (newtons: number) => `${fmt(newtons / 1000, 3)} kN`;

/** The truck's share of the load moves steadily from support A to support B as it drives across. */
export const bridgeForces = (bridgeMass: number, truckMass: number, truckAt: number) => {
  const bridgeWeight = bridgeMass * GRAVITY;
  const truckWeight = truckMass * GRAVITY;
  const forceB = (bridgeWeight * (BRIDGE_LENGTH / 2) + truckWeight * truckAt) / BRIDGE_LENGTH;

  return { bridgeWeight, truckWeight, forceB, forceA: bridgeWeight + truckWeight - forceB, total: bridgeWeight + truckWeight };
};

export const tonnesText = (kilograms: number) => `${(kilograms / 1000).toFixed(0)} t (${kilonewtons(kilograms * GRAVITY)})`;

const kilonewtonsTex = (newtons: number) => `${fmt(newtons / 1000, 3)}\\,\\mathrm{kN}`;

/** The sentence under the lab, with `$..$` maths. */
export const bridgeNote = (forces: ReturnType<typeof bridgeForces>, truckAt: number) =>
  `Working: moments about A, $F_{B} \\times 20 = ${kilonewtonsTex(forces.bridgeWeight)} \\times 10 + ${kilonewtonsTex(forces.truckWeight)} \\times ${truckAt.toFixed(1)}$, so $F_{B} = ${kilonewtonsTex(forces.forceB)}$. Forces balance: $F_{A} = ${kilonewtonsTex(forces.total)} - ${kilonewtonsTex(forces.forceB)} = ${kilonewtonsTex(forces.forceA)}$. As the truck moves from A to B, its share of the load moves steadily from A to B, so both lines on the graph are straight.`;
