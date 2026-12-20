import { describe, expect, test } from 'vitest';
import { suvatSteps } from './SuvatSolver';

const textOf = (values: readonly number[]) => (suvatSteps(values) ?? []).map(({ tex }) => tex).join(' ');

describe('suvatSteps', () => {
  test('finds v and s from u, a and t', () => {
    const text = textOf([2, NaN, 3, 4, NaN]);

    expect(text).toContain('v = u + at = 2 + 3 \\times 4 = 14');
    expect(text).toContain('s = ut + \\frac{1}{2}at^{2} = 2 \\times 4 + \\frac{1}{2} \\times 3 \\times 4^{2} = 32');
  });

  test('takes the positive root of the time quadratic and says so', () => {
    const text = textOf([0, NaN, 2, NaN, 9]);

    expect(text).toContain('t = \\frac{-u \\pm \\sqrt{u^{2} + 2as}}{a}');
    expect(text).toContain('= 3\\,\\mathrm{s}');
    expect(text).toContain('negative root is rejected');
    expect(text).toContain('v = 6\\,');
  });

  test('finds the stopping time and distance from u, v and a', () => {
    expect(textOf([20, 0, -5, NaN, NaN])).toContain('t = 4\\,\\mathrm{s}, \\quad s = 40\\,\\mathrm{m}');
  });

  test('refuses anything but exactly two blanks', () => {
    expect(suvatSteps([2, NaN, 3, NaN, NaN])).toBeUndefined();
    expect(suvatSteps([2, 14, 3, 4, 32])).toBeUndefined();
  });

  test('refuses a time that cannot be reached', () => {
    expect(suvatSteps([1, NaN, 1, NaN, -50])).toBeUndefined();
  });
});
