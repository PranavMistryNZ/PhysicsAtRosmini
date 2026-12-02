import { describe, expect, test } from 'vitest';
import { fieldAt } from './ElectromagneticWave';

describe('fieldAt', () => {
  test('a crest moves towards +x as time passes', () => {
    const cycles = 2;
    const crestNow = 0.125;

    expect(fieldAt(crestNow, cycles, 0)).toBeCloseTo(1);
    expect(fieldAt(crestNow + 0.1, cycles, 0.4)).toBeCloseTo(1);
  });
});
