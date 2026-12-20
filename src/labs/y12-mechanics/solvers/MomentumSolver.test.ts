import { describe, expect, test } from 'vitest';
import { momentumSteps } from './MomentumSolver';

const textOf = (values: number[]) => momentumSteps(values)?.map(({ tex }) => tex).join(' ');

describe('momentumSteps', () => {
  test('objects that stick together share the velocity from conserved momentum and lose kinetic energy', () => {
    const text = textOf([2, 3, 1, 0, NaN]);

    expect(text).toContain('= 2\\,\\mathrm{m\\,s^{-1}}');
    expect(text).toContain('inelastic');
  });

  test('equal masses swapping velocities is recognised as elastic', () => {
    const steps = momentumSteps([1, 4, 1, 0, 4]);

    expect(steps?.at(-1)?.tex).toContain('elastic');
    expect(steps?.at(-1)?.tex).not.toContain('inelastic');
  });

  test('a negative mass cannot be solved', () => {
    expect(momentumSteps([-1, 3, 1, 0, NaN])).toBeUndefined();
  });
});
