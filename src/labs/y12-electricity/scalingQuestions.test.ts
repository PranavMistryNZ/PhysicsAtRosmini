import { describe, expect, test } from 'vitest';
import { seeded } from '../../simulation/random';
import { SCALING_QUIZ_SIZE, createScalingProblems, createScalingQuestions } from './scalingQuestions';

const SEEDS = Array.from({ length: 200 }, (_, seed) => seed);
const TOLERANCE = 0.01;

/** Worked by hand from E = V/d, F = Eq, qV = 1/2 m v^2 and V = mgd/q. */
const EXPECTED_FACTORS: Readonly<Record<string, number>> = {
  'double-volts:field': 2,
  'double-volts:force': 2,
  'double-volts:speed': Math.SQRT2,
  'triple-volts:field': 3,
  'triple-volts:force': 3,
  'triple-volts:speed': Math.sqrt(3),
  'halve-volts:field': 1 / 2,
  'halve-volts:force': 1 / 2,
  'halve-volts:speed': 1 / Math.SQRT2,
  'double-gap:field': 1 / 2,
  'double-gap:force': 1 / 2,
  'double-gap:speed': 1,
  'halve-gap:field': 2,
  'halve-gap:force': 2,
  'halve-gap:speed': 1,
  'move-charge:field': 1,
  'move-charge:force': 1,
  'proton-to-alpha:field': 1,
  'proton-to-alpha:force': 2,
  'proton-to-alpha:speed': 1 / Math.SQRT2,
  'proton-to-electron:force': 1,
  'proton-to-electron:speed': Math.sqrt(1.67e-27 / 9.11e-31),
  'drop-double-gap:balanceVolts': 2,
  'drop-extra-electron:balanceVolts': 1 / 2,
};

describe('scaling questions', () => {
  test('every question has four different options that include the right one', () => {
    for (const seed of SEEDS) {
      for (const { options, answerIndex } of createScalingProblems(seeded(seed))) {
        expect(options).toHaveLength(4);
        expect(new Set(options.map(({ tex }) => tex)).size).toBe(4);
        expect(options[answerIndex]).toBeDefined();
      }
    }
  });

  test('a set holds the quiz size of different questions', () => {
    for (const seed of SEEDS) {
      const ids = createScalingQuestions(seeded(seed)).map(({ id }) => id);

      expect(new Set(ids).size).toBe(SCALING_QUIZ_SIZE);
    }
  });

  test('the marked answer is the factor the physics formulas give', () => {
    for (const seed of SEEDS) {
      for (const { changeId, quantity, options, answerIndex } of createScalingProblems(seeded(seed))) {
        const expected = EXPECTED_FACTORS[`${changeId}:${quantity}`];

        expect(expected, `${changeId}:${quantity}`).toBeDefined();
        expect(Math.abs((options[answerIndex]?.value ?? 0) / (expected ?? 1) - 1)).toBeLessThan(TOLERANCE);
      }
    }
  });

  test('doubling the separation leaves the final speed unchanged', () => {
    const problems = SEEDS.flatMap((seed) => createScalingProblems(seeded(seed))).filter(({ changeId, quantity }) => changeId === 'double-gap' && quantity === 'speed');

    expect(problems.length).toBeGreaterThan(0);
    for (const { options, answerIndex } of problems) expect(options[answerIndex]?.value).toBe(1);
  });

  test('the common slip of halving the speed is offered when the separation doubles', () => {
    const problems = SEEDS.flatMap((seed) => createScalingProblems(seeded(seed))).filter(({ changeId, quantity }) => changeId === 'double-gap' && quantity === 'speed');

    for (const { options } of problems) expect(options.map(({ value }) => value)).toContain(1 / 2);
  });
});
