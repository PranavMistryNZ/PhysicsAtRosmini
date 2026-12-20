import { describe, expect, test } from 'vitest';
import { texNumber } from '../../../simulation/texNumber';
import { energySteps } from './EnergySolver';

describe('energySteps', () => {
  test('a 2 kg mass dropped 5 m from rest reaches the free-fall speed', () => {
    const answer = energySteps([2, 5, 0, 0])?.at(-1)?.tex;

    expect(answer).toContain(`= ${texNumber(Math.sqrt(2 * 9.8 * 5))}\\,`);
  });

  test('friction that removes more energy than is available cannot be solved', () => {
    expect(energySteps([2, 5, 0, 100])).toBeUndefined();
  });
});
