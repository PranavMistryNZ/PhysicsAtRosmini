import { describe, expect, test } from 'vitest';
import { powerSteps } from './PowerSolver';

describe('powerSteps', () => {
  test('200 N over 15 m in 6 s does 3000 J at 500 W', () => {
    const steps = powerSteps([200, 15, 6]);

    expect(steps?.[0]?.tex).toContain('= 3000');
    expect(steps?.[1]?.tex).toContain('= 500');
    expect(steps?.[2]?.tex).toContain('= 500');
  });

  test('zero time cannot be solved', () => {
    expect(powerSteps([200, 15, 0])).toBeUndefined();
  });
});
