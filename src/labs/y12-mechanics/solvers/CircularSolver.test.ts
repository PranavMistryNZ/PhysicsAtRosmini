import { describe, expect, test } from 'vitest';
import { texNumber } from '../../../simulation/texNumber';
import { circularSteps } from './CircularSolver';

describe('circularSteps', () => {
  test('a 1200 kg car at 15 m/s on a 50 m radius needs 5400 N and takes 2 pi r over v to lap', () => {
    const steps = circularSteps([1200, 15, 50]);

    expect(steps?.[1]?.tex).toContain('= 5400');
    expect(steps?.[2]?.tex).toContain(`= ${texNumber((2 * Math.PI * 50) / 15)}`);
  });

  test('zero radius cannot be solved', () => {
    expect(circularSteps([1200, 15, 0])).toBeUndefined();
  });
});
