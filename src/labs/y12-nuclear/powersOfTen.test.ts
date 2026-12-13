import { describe, expect, test } from 'vitest';
import { fmt } from '../../simulation/format';
import { seeded } from '../../simulation/random';
import { FUSION_ENERGY_J, FUSION_MASS_DEFECT_KG } from './physics';
import { ESTIMATES, KEY_PRESSES, MASS_ENERGY_SLIPS, UNTIDY_EXAMPLES, createPowerProblems, createPowerQuestions, isTidy, movePoint, standardForm } from './powersOfTen';

const SEEDS = Array.from({ length: 200 }, (_, seed) => seed);

describe('standardForm', () => {
  test.each([
    [2.8215e-12, 2.8215, -12],
    [3.135e-29, 3.135, -29],
  ])('gives one digit before the point for %s', (value, front, power) => {
    expect(standardForm(value)).toEqual({ front, power });
  });
});

describe('movePoint', () => {
  test('moving left then right returns the same number', () => {
    const start = { front: 28.2, power: -13 };

    expect(movePoint(movePoint(start, 1), -1)).toEqual(start);
  });

  test('the value does not change', () => {
    for (const example of UNTIDY_EXAMPLES) {
      const moved = movePoint(example, 2);

      expect(moved.front * 10 ** moved.power).toBeCloseTo(example.front * 10 ** example.power, 25);
    }
  });

  test('28.2 x 10^-13 moved left once is exactly 2.82 x 10^-12', () => {
    expect(movePoint({ front: 28.2, power: -13 }, 1)).toEqual({ front: 2.82, power: -12 });
  });
});

describe('isTidy', () => {
  test.each([
    [1, true],
    [9.99, true],
    [-5, true],
    [10, false],
    [0.5, false],
    [28.2, false],
  ])('front %s is tidy: %s', (front, expected) => {
    expect(isTidy({ front, power: 0 })).toBe(expected);
  });
});

describe('createPowerQuestions', () => {
  test.each(SEEDS)('seed %s gives four distinct options with the answer among them', (seed) => {
    for (const { options, answerIndex } of createPowerQuestions(seeded(seed))) {
      expect(new Set(options).size).toBe(4);
      expect(options[answerIndex]).toBeDefined();
    }
  });

  test('the correct power is the power of the real result in standard form', () => {
    for (const seed of SEEDS) {
      for (const { answer, exact } of createPowerProblems(seeded(seed))) {
        expect(answer.power).toBe(standardForm(exact).power);
        expect(answer.front).toBeCloseTo(standardForm(exact).front, 8);
      }
    }
  });

  test('the correct option shows the power of the answer', () => {
    for (const seed of SEEDS) {
      const questions = createPowerQuestions(seeded(seed));
      const problems = createPowerProblems(seeded(seed));

      questions.forEach(({ options, answerIndex }, index) => {
        expect(options[answerIndex]).toBe(`$10^{${problems[index]?.answer.power}}$`);
      });
    }
  });
});

describe('MASS_ENERGY_SLIPS', () => {
  test('every bad index is inside its answer lines', () => {
    for (const { answer, bad } of MASS_ENERGY_SLIPS) {
      expect(bad).toBeGreaterThanOrEqual(0);
      expect(bad).toBeLessThan(answer.length);
    }
  });
});

describe('ESTIMATES', () => {
  test('the answers match the fusion mass lost and energy', () => {
    expect(ESTIMATES.map(({ answerPower }) => answerPower)).toEqual([standardForm(FUSION_MASS_DEFECT_KG).power, standardForm(FUSION_ENERGY_J).power]);
  });

  test('every question offers its answer', () => {
    for (const { options, answerPower } of ESTIMATES) {
      expect(options.map(([power]) => power)).toContain(answerPower);
    }
  });
});

describe('KEY_PRESSES', () => {
  test('the last display is the fusion energy to 3 significant figures', () => {
    expect(KEY_PRESSES.at(-1)?.display).toBe(fmt(FUSION_ENERGY_J, 3));
  });
});
