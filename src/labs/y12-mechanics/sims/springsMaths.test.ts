import { describe, expect, it } from 'vitest';
import { hangingSpring } from './springsMaths';

describe('hanging spring equations', () => {
  it('doubles the extension but quadruples the stored energy when the mass doubles', () => {
    const one = hangingSpring(200, 1);
    const two = hangingSpring(200, 2);

    expect(two.extension).toBeCloseTo(one.extension * 2);
    expect(two.energy).toBeCloseTo(one.energy * 4);
  });

  it('stores no energy with no mass', () => {
    expect(hangingSpring(200, 0)).toEqual({ force: 0, extension: 0, energy: 0 });
  });
});
