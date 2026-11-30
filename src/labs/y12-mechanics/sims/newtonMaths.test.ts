import { describe, expect, it } from 'vitest';
import { accelerationOf, advanceBox, forcesOn } from './newtonMaths';

describe('Newton second law equations', () => {
  it('holds the box still while the push is below the friction limit', () => {
    expect(forcesOn(4, 5, 'carpet', 0).net).toBe(0);
    expect(accelerationOf(4, 5, 'carpet', 0)).toBe(0);
    expect(advanceBox(4, 5, 'carpet', 0, 0, 0.5)).toEqual({ speed: 0, distance: 0 });
  });

  it('accelerates at net force over mass once the push beats friction', () => {
    const { net } = forcesOn(4, 30, 'wood', 0);

    expect(net).toBeCloseTo(30 - 0.25 * 4 * 9.8);
    expect(accelerationOf(4, 30, 'wood', 0)).toBeCloseTo(net / 4);
    expect(Number.isFinite(advanceBox(4, 30, 'wood', 0, 0, 0.1).distance)).toBe(true);
  });
});
