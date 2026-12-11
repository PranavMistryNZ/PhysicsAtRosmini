import { describe, expect, it } from 'vitest';
import { PLACE_TOLERANCE, checkPlacements, createLineTask, linePosition, type Placements } from './placeLines';

const seeded = (seed: number) => {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
};

describe('createLineTask', () => {
  it.for([1, 2, 3, 42, 1000])('gives four distinct downward jumps between real levels of the atom (seed %i)', (seed) => {
    const task = createLineTask(seeded(seed));

    expect(task.levels).toHaveLength(4);
    expect(task.levels.toSorted((a, b) => a - b)).toEqual(task.levels);
    expect(task.jumps.map((jump) => jump.letter)).toEqual(['a', 'b', 'c', 'd']);
    task.jumps.forEach((jump) => {
      expect(task.levels).toContain(jump.upperEnergy);
      expect(task.levels).toContain(jump.lowerEnergy);
      expect(jump.energy).toBeCloseTo(jump.upperEnergy - jump.lowerEnergy, 5);
      expect(jump.energy).toBeGreaterThan(0);
    });
    expect(new Set(task.jumps.map((jump) => `${jump.upperEnergy}/${jump.lowerEnergy}`)).size).toBe(4);
  });

  it('gives the lowest-energy jump as the line already drawn, like the exam diagram', () => {
    const task = createLineTask(seeded(7));

    expect(task.given.energy).toBe(Math.min(...task.jumps.map((jump) => jump.energy)));
  });

  it('keeps every line on the axis, with room past the highest one', () => {
    const task = createLineTask(seeded(9));
    const positions = task.jumps.map((jump) => linePosition(task, jump));

    expect(Math.max(...positions)).toBeLessThan(1);
    expect(Math.min(...positions)).toBeGreaterThan(0);
  });
});

describe('checkPlacements', () => {
  const task = createLineTask(seeded(11));
  const others = task.jumps.filter((jump) => jump !== task.given);

  it('accepts lines within the tolerance of their true position and counts the given line as correct', () => {
    const placements: Placements = Object.fromEntries(others.map((jump) => [jump.letter, linePosition(task, jump) + PLACE_TOLERANCE / 2]));

    expect(checkPlacements(task, placements).every(({ result }) => result === 'correct')).toBe(true);
  });

  it('says which way a misplaced line is off, and which lines were never placed', () => {
    const [low, high] = others;
    if (!low || !high) throw new Error('task has too few jumps');
    const placements: Placements = { [low.letter]: linePosition(task, low) - 3 * PLACE_TOLERANCE, [high.letter]: linePosition(task, high) + 3 * PLACE_TOLERANCE };

    const results = Object.fromEntries(checkPlacements(task, placements).map(({ jump, result }) => [jump.letter, result]));

    expect(results[low.letter]).toBe('too low');
    expect(results[high.letter]).toBe('too high');
    expect(results[task.given.letter]).toBe('correct');
    expect(Object.values(results).filter((result) => result === 'not placed')).toHaveLength(1);
  });
});
