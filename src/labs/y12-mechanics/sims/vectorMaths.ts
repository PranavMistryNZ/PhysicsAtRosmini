import type { Random } from '../../../simulation/random';
import { fmt } from '../../../simulation/format';
import { signed } from './signed';

export type Parts = { readonly ax: number; readonly ay: number; readonly bx: number; readonly by: number };
export type Operation = 'add' | 'sub';

export const EAST_RANGE = 5;
export const NORTH_RANGE = 4;
const TINY = 1e-9;

export const PRESETS: readonly { readonly label: string; readonly parts: Parts }[] = [
  { label: '3 m east, then 4 m north', parts: { ax: 3, ay: 0, bx: 0, by: 4 } },
  { label: 'Same direction', parts: { ax: 5, ay: 0, bx: 3, by: 0 } },
  { label: 'Opposite directions', parts: { ax: 5, ay: 0, bx: -3, by: 0 } },
  { label: 'Any angle', parts: { ax: 4, ay: 1, bx: -1, by: 3 } },
];

/** Two non-zero vectors with whole-metre parts. */
export const randomParts = (random: Random = Math.random): Parts => {
  const pick = (range: number) => Math.round((random() * 2 - 1) * range);
  for (;;) {
    const parts = { ax: pick(4), ay: pick(3), bx: pick(4), by: pick(3) };
    if ((parts.ax || parts.ay) && (parts.bx || parts.by)) return parts;
  }
};

export const directionText = (x: number, y: number) => {
  if (Math.abs(x) < TINY && Math.abs(y) < TINY) return 'none';
  if (Math.abs(y) < TINY) return x > 0 ? 'east' : 'west';
  if (Math.abs(x) < TINY) return y > 0 ? 'north' : 'south';
  const angle = (Math.atan(Math.abs(y) / Math.abs(x)) * 180) / Math.PI;

  return `${fmt(angle, 2)}° ${y > 0 ? 'north' : 'south'} of ${x > 0 ? 'east' : 'west'}`;
};

export const vectorText = (x: number, y: number) => {
  const size = Math.hypot(x, y);

  return size < TINY ? '0 m' : `${fmt(size)} m, ${directionText(x, y)}`;
};

const squared = (value: number) => (value < 0 ? `(${value})^{2}` : `${value}^{2}`);

/** Resultant of A + B, or A - B when `operation` is `sub`. */
export const resultOf = ({ ax, ay, bx, by }: Parts, operation: Operation) => {
  const sign = operation === 'sub' ? -1 : 1;

  return { bx: sign * bx, by: sign * by, rx: ax + sign * bx, ry: ay + sign * by };
};

/** The sentence under the lab, with `$..$` maths. */
export const additionNote = (parts: Parts, operation: Operation) => {
  const { ax, ay } = parts;
  const { bx, by, rx, ry } = resultOf(parts, operation);
  const size = Math.hypot(rx, ry);
  const sizeA = Math.hypot(ax, ay);
  const sizeB = Math.hypot(bx, by);
  const isParallel = Math.abs(ax * by - ay * bx) < TINY && (ax || ay) && (bx || by);
  const isPerpendicular = Math.abs(ax * bx + ay * by) < TINY && (ax || ay) && (bx || by);
  let note: string;
  if (size < TINY) note = 'The arrows end where they started, so the resultant is zero: the vectors cancel exactly.';
  else if (isParallel) {
    note =
      ax * bx + ay * by > 0
        ? `The vectors point the same way, so their sizes simply add: ${fmt(sizeA)} + ${fmt(sizeB)} = ${fmt(size)} m.`
        : `The vectors point in opposite directions, so subtract the sizes: |${fmt(sizeA)} − ${fmt(sizeB)}| = ${fmt(size)} m, in the direction of the bigger one.`;
  } else if (isPerpendicular) {
    note = `At right angles: $R = \\sqrt{${fmt(sizeA)}^{2} + ${fmt(sizeB)}^{2}} = ${fmt(size)}\\,\\mathrm{m}$. Note this is less than ${fmt(sizeA + sizeB)} m, the sum of the sizes.`;
  } else {
    note = `Add the parts separately: east ${signed(ax, 0, true)} ${bx < 0 ? '−' : '+'} ${Math.abs(bx)} = ${signed(rx, 0, true)} m, north ${signed(ay, 0, true)} ${by < 0 ? '−' : '+'} ${Math.abs(by)} = ${signed(ry, 0, true)} m. Then $R = \\sqrt{${squared(rx)} + ${squared(ry)}} = ${fmt(size)}\\,\\mathrm{m}$.`;
  }

  return operation === 'sub' && size > TINY ? `To subtract B, flip it round to −B and add it nose to tail after A. The resultant runs from the tail of A to the nose of −B. ${note}` : note;
};

export const SORT_ITEMS: readonly { readonly name: string; readonly isVector: boolean; readonly why: string }[] = [
  { name: 'mass', isVector: false, why: 'Mass has size only: 5 kg has no direction.' },
  { name: 'distance', isVector: false, why: 'Distance is how far you travelled along the path, with no direction.' },
  { name: 'displacement', isVector: true, why: 'Displacement is how far and in which direction from the start.' },
  { name: 'speed', isVector: false, why: 'Speed is how fast, not which way.' },
  { name: 'velocity', isVector: true, why: 'Velocity is speed in a stated direction.' },
  { name: 'time', isVector: false, why: 'Time has no direction.' },
  { name: 'acceleration', isVector: true, why: 'Acceleration has a direction, the same as the change in velocity.' },
  { name: 'force', isVector: true, why: 'A force always pushes or pulls in a direction.' },
  { name: 'weight', isVector: true, why: 'Weight is a force, so it has a direction: downwards.' },
  { name: 'energy', isVector: false, why: 'Energy has size only. Kinetic energy is never negative.' },
  { name: 'momentum', isVector: true, why: 'Momentum has the same direction as the velocity.' },
  { name: 'temperature', isVector: false, why: 'Temperature has size only.' },
  { name: 'power', isVector: false, why: 'Power is energy per second, so it has no direction.' },
  { name: 'impulse', isVector: true, why: 'Impulse is a change in momentum, so it has a direction.' },
];
