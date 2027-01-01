import { describe, expect, test } from 'vitest';
import { impulseSteps } from './ImpulseSolver';

describe('impulseSteps', () => {
  test('a bounced ball gives a negative impulse and average force', () => {
    const text = impulseSteps([0.5, 20, -15, 0.02])?.map(({ tex }) => tex).join(' ');

    expect(text).toContain('-17.5');
    expect(text).toContain('-875');
  });

  test('zero contact time cannot be solved', () => {
    expect(impulseSteps([0.5, 20, -15, 0])).toBeUndefined();
  });
});
