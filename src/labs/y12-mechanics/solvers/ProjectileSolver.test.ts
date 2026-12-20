import { describe, expect, test } from 'vitest';
import { projectileSteps } from './ProjectileSolver';

const textOf = (values: readonly number[]) => (projectileSteps(values) ?? []).map(({ tex }) => tex).join(' ');

describe('projectileSteps', () => {
  test('gives the textbook flight time, range and height for 20 m/s at 30 degrees from the ground', () => {
    const text = textOf([20, 30, 0]);

    expect(text).toContain('= 2.04\\,\\mathrm{s}');
    expect(text).toContain('= 35.3\\,\\mathrm{m}');
    expect(text).toContain('= 5.1\\,\\mathrm{m}');
  });

  test('a launch from a height flies longer than one from the ground', () => {
    expect(textOf([10, 0, 19.6])).toContain('= 2\\,\\mathrm{s}');
  });

  test('refuses a negative speed or an angle past vertical', () => {
    expect(projectileSteps([-5, 30, 0])).toBeUndefined();
    expect(projectileSteps([10, 120, 0])).toBeUndefined();
  });

  test('refuses a launch that goes nowhere', () => {
    expect(projectileSteps([0, 45, 0])).toBeUndefined();
  });
});
