import { fmt } from '../../../simulation/format';
import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';

export type Vec = readonly [number, number];
/** An arrow on the grid: where its tail sits and the vector it stands for. One grid square is one kg m s^-1. */
export type Placed = { readonly tail: Vec; readonly vec: Vec };
export type MomentumMode = 'change' | 'collision';
/** `change`: a body's momentum turns from `pi` to `pf`. `collision`: a body with momentum `pi` hits a still one of mass `massB` and leaves with `pf`. */
export type MomentumSetup = { readonly mode: MomentumMode; readonly mass: number; readonly massB: number; readonly pi: Vec; readonly pf: Vec };
export type RequiredArrow = { readonly name: string; readonly vec: Vec; readonly reversedHint?: string };
export type DiagramCheck = { readonly problems: readonly string[]; readonly isCorrect: boolean; readonly resultant: Placed | undefined };

export const ORIGIN: Vec = [0, 0];
const LENGTH_TOLERANCE = 0.1;
const MIN_LENGTH_TOLERANCE = 0.5;
const ANGLE_TOLERANCE_DEGREES = 10;
const JOIN_TOLERANCE = 0.5;
const ZERO = 1e-9;
const UNIT_P = '\\,\\mathrm{kg\\,m\\,s^{-1}}';
const UNIT_V = '\\,\\mathrm{m\\,s^{-1}}';
const MASSES = [0.25, 0.5, 1, 2];
const MIN_TURN_DEGREES = 30;
const MIN_ARROW = 2;

const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]];
const neg = (a: Vec): Vec => [-a[0], -a[1]];

export const lengthOf = (v: Vec) => Math.hypot(v[0], v[1]);
const degreesBetween = (a: Vec, b: Vec) => (Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])) * 180) / Math.PI;
const isSame = (a: Vec, b: Vec) => lengthOf(sub(a, b)) < ZERO;
const isNear = (a: Vec, b: Vec, tolerance = JOIN_TOLERANCE) => lengthOf(sub(a, b)) <= tolerance;
const headOf = ({ tail, vec }: Placed): Vec => add(tail, vec);

/** North and east are +y and +x. Gives "north", "30° south of west" and so on. */
export const directionText = (v: Vec) => {
  const [x, y] = v;
  if (Math.abs(y) < ZERO) return x >= 0 ? 'east' : 'west';
  if (Math.abs(x) < ZERO) return y > 0 ? 'north' : 'south';

  const degrees = Math.round((Math.atan(Math.abs(y) / Math.abs(x)) * 180) / Math.PI);

  return `${degrees}° ${y > 0 ? 'north' : 'south'} of ${x > 0 ? 'east' : 'west'}`;
};

export const describeVec = (v: Vec, unit: string, scale = 1) => `${fmt(lengthOf(v) / scale)} ${unit} ${directionText(v)}`;

export const answerOf = ({ mode, pi, pf }: MomentumSetup): Vec => (mode === 'change' ? sub(pf, pi) : sub(pi, pf));

/** The two arrows the student must end up with, first the one the student sees first. */
export const requiredArrows = (setup: MomentumSetup): readonly [RequiredArrow, RequiredArrow] =>
  setup.mode === 'change'
    ? [{ name: 'p_i', vec: neg(setup.pi), reversedHint: 'p_i is not reversed. The change is p_f + (-p_i), so the arrow for p_i must point the other way.' }, { name: 'p_f', vec: setup.pf }]
    : [
        { name: "p_A'", vec: setup.pf },
        { name: "p_B'", vec: answerOf(setup) },
      ];

/** The model diagram: the required arrows nose to tail from the origin, so the answer from the origin closes the triangle. */
export const solvedArrows = (setup: MomentumSetup): readonly [Placed, Placed] => {
  const [first, second] = requiredArrows(setup);

  return [
    { tail: ORIGIN, vec: first.vec },
    { tail: first.vec, vec: second.vec },
  ];
};

/** Where each arrow starts, so the student moves given arrows rather than making them from nothing. */
export const startingArrows = (setup: MomentumSetup): readonly [Placed, Placed] => {
  const given: readonly [Vec, Vec] = setup.mode === 'change' ? [setup.pi, setup.pf] : [setup.pf, [2, 0]];
  const centre = (vec: Vec, x: number, y: number): Vec => [x - vec[0] / 2, y - vec[1] / 2];

  return [
    { tail: centre(given[0], -4, -3), vec: given[0] },
    { tail: centre(given[1], 3, 3), vec: given[1] },
  ];
};

const compareArrow = (required: RequiredArrow, placed: Placed): string | undefined => {
  const { name, vec, reversedHint } = required;
  const isLengthRight = Math.abs(lengthOf(placed.vec) - lengthOf(vec)) <= Math.max(MIN_LENGTH_TOLERANCE, LENGTH_TOLERANCE * lengthOf(vec));
  const isAngleRight = degreesBetween(placed.vec, vec) <= ANGLE_TOLERANCE_DEGREES;
  if (isLengthRight && isAngleRight) return undefined;
  if (isLengthRight && degreesBetween(placed.vec, neg(vec)) <= ANGLE_TOLERANCE_DEGREES) return reversedHint ?? `${name} points the wrong way.`;
  if (isAngleRight) return `${name} has the wrong length.`;

  return isLengthRight ? `${name} points in the wrong direction.` : `${name} has the wrong length and direction.`;
};

/** Compares the student's two arrows with the answer and says what is wrong. */
export const checkDiagram = (setup: MomentumSetup, placed: readonly [Placed, Placed]): DiagramCheck => {
  const [first, second] = placed;
  const required = requiredArrows(setup);
  const problems = placed.flatMap((arrow, index) => compareArrow(required[index] as RequiredArrow, arrow) ?? []);

  const isFirstThenSecond = isNear(headOf(first), second.tail);
  const isSecondThenFirst = isNear(headOf(second), first.tail);
  if (!isFirstThenSecond && !isSecondThenFirst) problems.push('The arrows are not nose to tail: the head of one must touch the tail of the other.');

  const start = isFirstThenSecond ? first : second;
  const end = isFirstThenSecond ? second : first;
  const resultant: Placed | undefined = isFirstThenSecond || isSecondThenFirst ? { tail: start.tail, vec: add(start.vec, end.vec) } : undefined;
  if (setup.mode === 'collision' && resultant && !isNear(resultant.tail, ORIGIN)) problems.push("Start the triangle at the tail of p_total: p_A' and p_B' together must run from there to its head.");

  return { problems, isCorrect: problems.length === 0, resultant };
};

export const isRightAngle = ({ pi, pf }: MomentumSetup) => Math.abs(pi[0] * pf[0] + pi[1] * pf[1]) < ZERO;

const pick = <Item>(items: readonly Item[], random: () => number) => items[Math.floor(random() * items.length)] as Item;
const whole = (min: number, max: number, random: () => number) => min + Math.floor(random() * (max - min + 1));
const AXES: readonly Vec[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const scaled = (v: Vec, k: number): Vec => [v[0] * k, v[1] * k];

const randomChange = (random: () => number): MomentumSetup => {
  const mass = pick(MASSES, random);
  const axis = pick(AXES, random);
  const pi = scaled(axis, whole(3, 8, random));
  const isRight = random() < 0.5;
  const perpendicular: Vec = [axis[1], axis[0]];
  const pf: Vec = isRight ? scaled(perpendicular, pick([-1, 1], random) * whole(2, 8, random)) : [whole(-7, 7, random), whole(-7, 7, random)];
  const candidate: MomentumSetup = { mode: 'change', mass, massB: 1, pi, pf };
  const isTurnBigEnough = lengthOf(pf) >= MIN_ARROW && degreesBetween(pi, pf) >= MIN_TURN_DEGREES;

  return isTurnBigEnough ? candidate : randomChange(random);
};

const randomCollision = (random: () => number): MomentumSetup => {
  const total = whole(6, 10, random);
  const pf: Vec = [whole(1, total - 1, random), pick([-1, 1], random) * whole(2, 6, random)];
  const candidate: MomentumSetup = { mode: 'collision', mass: pick([0.5, 1, 2], random), massB: pick([0.5, 1, 1.5, 2], random), pi: [total, 0], pf };

  return lengthOf(answerOf(candidate)) >= MIN_ARROW ? candidate : randomCollision(random);
};

/** A new set-up with whole-number momentum components, so the grid answer is exact. */
export const randomSetup = (mode: MomentumMode, random: () => number): MomentumSetup => (mode === 'change' ? randomChange(random) : randomCollision(random));

export const DEFAULT_CHANGE: MomentumSetup = { mode: 'change', mass: 0.5, pi: [6, 0], pf: [0, 8], massB: 1 };
export const DEFAULT_COLLISION: MomentumSetup = { mode: 'collision', mass: 1, massB: 2, pi: [8, 0], pf: [3, 4] };

/** The kg m s^-1 and m s^-1 units are TeX so the working can sit inside `$...$`. */
const quantity = (value: number, unit: string, figures?: number) => `${texNumber(value, figures)}${unit}`;
const squared = (value: number) => (value < 0 ? `(${texNumber(value)})^{2}` : `${texNumber(value)}^{2}`);

const magnitudeStep = (title: string, name: string, vec: Vec, legs: readonly [string, number, number]): WorkingStep => {
  const [description, a, b] = legs;
  const size = lengthOf(vec);

  return { title, text: `${description}. $|${name}| = \\sqrt{${squared(a)} + ${squared(b)}} = ${quantity(size, UNIT_P)}$.` };
};

const directionStep = (name: string, vec: Vec): WorkingStep => {
  const [x, y] = vec;
  if (Math.abs(x) < ZERO || Math.abs(y) < ZERO) return { title: 'Direction', text: `$${name}$ lies along one axis, so it points **${directionText(vec)}**. Always state the reference (north, east or an angle from them).` };

  const degrees = Math.round((Math.atan(Math.abs(y) / Math.abs(x)) * 180) / Math.PI);

  return {
    title: 'Direction',
    text: `$\\theta = \\tan^{-1}\\left(\\dfrac{${texNumber(Math.abs(y))}}{${texNumber(Math.abs(x))}}\\right) = ${degrees}^\\circ$, so $${name}$ points **${directionText(vec)}**. Give the reference for the angle.`,
  };
};

const changeWorking = ({ mass, pi, pf }: MomentumSetup, force: number): WorkingStep[] => {
  const change = sub(pf, pi);
  const size = lengthOf(change);
  const rightAngle = isRightAngle({ mode: 'change', mass, massB: 1, pi, pf });
  const minusPi = neg(pi);
  const legs: readonly [string, number, number] = rightAngle
    ? ['-p_i and p_f meet at a right angle, so use Pythagoras', lengthOf(pi), lengthOf(pf)]
    : [`Components: $\\Delta p_x = ${texNumber(pf[0])} - (${texNumber(pi[0])}) = ${texNumber(change[0])}$ and $\\Delta p_y = ${texNumber(pf[1])} - (${texNumber(pi[1])}) = ${texNumber(change[1])}$`, change[0], change[1]];
  const sameSpeed = Math.abs(lengthOf(pi) - lengthOf(pf)) < ZERO;

  return [
    {
      title: 'Momentum before and after',
      text: `$p_i = mv_i = ${texNumber(mass)} \\times ${quantity(lengthOf(pi) / mass, UNIT_V)} = ${quantity(lengthOf(pi), UNIT_P)}$ ${directionText(pi)}; $p_f = mv_f = ${texNumber(mass)} \\times ${quantity(lengthOf(pf) / mass, UNIT_V)} = ${quantity(lengthOf(pf), UNIT_P)}$ ${directionText(pf)}.`,
    },
    { title: 'Vector diagram', text: `$\\Delta p = p_f - p_i = p_f + (-p_i)$. Reverse $p_i$ (same length, opposite direction: ${directionText(minusPi)}), then draw $p_f$ from its head, nose to tail. $\\Delta p$ closes the triangle.` },
    magnitudeStep('Magnitude', '\\Delta p', change, legs),
    directionStep('\\Delta p', change),
    { title: 'Time from the force', text: `$\\Delta t = \\dfrac{\\Delta p}{F} = \\dfrac{${texNumber(size)}}{${texNumber(force)}} = ${quantity(size / force, '\\,\\mathrm{s}')}$ (impulse $F\\Delta t = \\Delta p$).` },
    {
      title: 'Sense check',
      text: sameSpeed
        ? 'The speed did not change but the direction did, so the momentum changed: momentum is a vector. The force must act along $\\Delta p$.'
        : 'The force on the object acts along $\\Delta p$, from the old direction towards the new one. $\\Delta p$ is not $|p_f| - |p_i|$ unless the motion stays on one line.',
    },
  ];
};

const collisionWorking = ({ mass, massB, pi, pf }: MomentumSetup): WorkingStep[] => {
  const other = sub(pi, pf);
  const speed = lengthOf(other) / massB;

  return [
    { title: 'Momentum before', text: `$p_A = m_Av_A = ${texNumber(mass)} \\times ${quantity(lengthOf(pi) / mass, UNIT_V)} = ${quantity(lengthOf(pi), UNIT_P)}$ ${directionText(pi)}. B is still, so this is the total.` },
    { title: 'Conservation', text: `No external force, so total momentum is conserved: $p_A = p_{A}' + p_{B}'$. Draw the triangle, then $p_{B}' = p_A - p_{A}'$ closes it.` },
    {
      title: 'Components',
      text: `$p_{Bx}' = ${texNumber(pi[0])} - ${texNumber(pf[0])} = ${texNumber(other[0])}$ and $p_{By}' = ${texNumber(pi[1])} - ${texNumber(pf[1])} = ${texNumber(other[1])}$ (both in kg m s⁻¹).`,
    },
    magnitudeStep('Magnitude', "p_{B}'", other, ['The two components are at right angles, so use Pythagoras', other[0], other[1]]),
    directionStep("p_{B}'", other),
    { title: 'Speed of B', text: `$v_B = \\dfrac{p_{B}'}{m_B} = \\dfrac{${texNumber(lengthOf(other))}}{${texNumber(massB)}} = ${quantity(speed, UNIT_V)}$ ${directionText(other)}.` },
    { title: 'Sense check', text: `Add back: $p_{Ax}' + p_{Bx}' = ${texNumber(pf[0] + other[0])}$ and $p_{Ay}' + p_{By}' = ${texNumber(pf[1] + other[1])}$ match the starting momentum. A has momentum in one direction after, so B takes the rest, on the other side.` },
  ];
};

export const momentumWorking = (setup: MomentumSetup, force: number): WorkingStep[] => (setup.mode === 'change' ? changeWorking(setup, force) : collisionWorking(setup));
