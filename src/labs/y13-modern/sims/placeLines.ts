import type { Random } from '../../../simulation/random';

export const LETTERS = ['a', 'b', 'c', 'd'] as const;

export type Letter = (typeof LETTERS)[number];

/** A downward jump between two levels of the made-up atom. Energies in eV; `energy` is what the photon carries away. */
export type LabelledJump = {
  readonly letter: Letter;
  readonly upperEnergy: number;
  readonly lowerEnergy: number;
  readonly energy: number;
};

export type LineTask = {
  /** Level energies in eV, ground state first. */
  readonly levels: readonly number[];
  /** In letter order, which is the order the arrows are drawn on the diagram. */
  readonly jumps: readonly LabelledJump[];
  /** The lowest-frequency line, drawn on the axis for the student. */
  readonly given: LabelledJump;
};

/** Where a line goes, as a fraction of the axis from 0 Hz. */
export type Placements = Partial<Record<Letter, number>>;

export type PlacementResult = 'correct' | 'too low' | 'too high' | 'not placed';

export type PlacementCheck = { readonly jump: LabelledJump; readonly result: PlacementResult };

const LEVEL_COUNT = 4;
const MIN_GAP_EV = 1;
const GAP_SPREAD_EV = 4;
const TOP_LEVEL_MIN_EV = -2.5;
/** The axis runs a little past the highest line so it is not on the very end. */
const AXIS_HEADROOM = 1.15;
/** Lines closer than this fraction of the axis would be hard to place apart. */
const MIN_LINE_SEPARATION = 0.08;
/** How close to the true position, as a fraction of the axis, a placed line must be. */
export const PLACE_TOLERANCE = 0.05;

const roundTenth = (value: number) => Math.round(value * 10) / 10;

const shuffled = <Item>(items: readonly Item[], random: Random) =>
  items
    .map((item) => ({ item, key: random() }))
    .toSorted((a, b) => a.key - b.key)
    .map(({ item }) => item);

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

const randomLevels = (random: Random) => {
  const gaps = Array.from({ length: LEVEL_COUNT - 1 }, () => roundTenth(MIN_GAP_EV + random() * GAP_SPREAD_EV));
  const top = roundTenth(TOP_LEVEL_MIN_EV * random());
  const belowTop = gaps.map((_, index) => roundTenth(top - sum(gaps.slice(index))));

  return [...belowTop, top];
};

const allJumps = (levels: readonly number[]) =>
  levels.flatMap((upperEnergy, upper) => levels.slice(0, upper).map((lowerEnergy) => ({ upperEnergy, lowerEnergy, energy: roundTenth(upperEnergy - lowerEnergy) })));

const axisMaxOf = (jumps: readonly LabelledJump[]) => Math.max(...jumps.map((jump) => jump.energy)) * AXIS_HEADROOM;

/** Where a line belongs, as a fraction of the axis: frequency is proportional to the energy given out. */
export const linePosition = (task: LineTask, jump: LabelledJump) => jump.energy / axisMaxOf(task.jumps);

const isWellSpread = (jumps: readonly LabelledJump[]) => {
  const minSeparation = MIN_LINE_SEPARATION * axisMaxOf(jumps);

  return jumps.every((first) => jumps.every((second) => first === second || Math.abs(first.energy - second.energy) >= minSeparation));
};

/** A made-up atom with four levels and four labelled jumps whose lines are far enough apart to place. */
export const createLineTask = (random: Random = Math.random): LineTask => {
  for (;;) {
    const levels = randomLevels(random);
    const chosen = shuffled(allJumps(levels), random);
    const jumps = LETTERS.flatMap((letter, index) => {
      const jump = chosen[index];
      return jump ? [{ ...jump, letter }] : [];
    });
    const given = jumps.reduce((lowest, jump) => (jump.energy < lowest.energy ? jump : lowest));

    if (isWellSpread(jumps)) return { levels, jumps, given };
  }
};

/** How each line the student placed compares with where it belongs. The given line is always correct. */
export const checkPlacements = (task: LineTask, placements: Placements) =>
  task.jumps.map((jump): PlacementCheck => {
    const placed = jump === task.given ? linePosition(task, jump) : placements[jump.letter];
    if (placed === undefined) return { jump, result: 'not placed' };

    const error = placed - linePosition(task, jump);
    if (Math.abs(error) <= PLACE_TOLERANCE) return { jump, result: 'correct' };

    return { jump, result: error < 0 ? 'too low' : 'too high' };
  });
