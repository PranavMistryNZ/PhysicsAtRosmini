import { describe, expect, test } from 'vitest';
import { forceSteps } from './ForceSolver';

const textOf = (values: readonly number[]) => (forceSteps(values) ?? []).map(({ tex }) => tex).join(' ');

describe('forceSteps', () => {
  test('gives 2.9 m/s^2 for 10 kg on a 30 degree slope with 20 N of friction', () => {
    const text = textOf([10, 30, 20]);

    expect(text).toContain('= 98\\,\\mathrm{N}');
    expect(text).toContain('= 49\\,\\mathrm{N}');
    expect(text).toContain('= 29\\,\\mathrm{N}');
    expect(text).toContain('= 2.9\\,\\mathrm{m\\,s^{-2}}');
  });

  test('says the object stays at rest when friction is at least the slope component', () => {
    const text = textOf([10, 30, 60]);

    expect(text).toContain('stays at rest');
    expect(text).not.toContain('F_{net}}{m}');
  });

  test('refuses a zero mass', () => {
    expect(forceSteps([0, 30, 5])).toBeUndefined();
  });
});
