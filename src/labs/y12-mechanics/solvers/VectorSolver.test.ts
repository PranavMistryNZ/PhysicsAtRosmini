import { describe, expect, test } from 'vitest';
import { vectorSteps } from './VectorSolver';

const textOf = (values: readonly number[]) => (vectorSteps(values) ?? []).map(({ tex }) => tex).join(' ');

describe('vectorSteps', () => {
  test('adds a 5 east and a 3 north vector into 5.83 at 31 degrees', () => {
    const text = textOf([5, 0, 3, 90]);

    expect(text).toContain('R_{x} = 5 + 0 = 5');
    expect(text).toContain('= 5.83');
    expect(text).toContain('= 31^{\\circ}');
  });

  test('adds 180 degrees when the resultant points west of north', () => {
    expect(textOf([5, 180, 3, 90])).toContain('then add } 180^{\\circ}');
    expect(textOf([5, 180, 3, 90])).toContain('149^{\\circ}');
  });

  test('refuses vectors that cancel exactly', () => {
    expect(vectorSteps([4, 0, 4, 180])).toBeUndefined();
  });

  test('refuses a negative magnitude', () => {
    expect(vectorSteps([-1, 0, 2, 90])).toBeUndefined();
  });
});
