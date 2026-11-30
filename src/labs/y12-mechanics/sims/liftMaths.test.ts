import { describe, expect, it } from 'vitest';
import { liftAt, scalesOf, tripDuration, truthOf } from './liftMaths';

describe('lift equations', () => {
  it('reads more, your mass, then less on a ride up', () => {
    expect(scalesOf(60, liftAt('up', 1).acceleration).reading).toBeGreaterThan(60);
    expect(scalesOf(60, liftAt('up', 4).acceleration).reading).toBeCloseTo(60);
    expect(scalesOf(60, liftAt('up', 9).acceleration).reading).toBeLessThan(60);
    expect(truthOf('up')).toBe('more');
  });

  it('reads zero in free fall and ends every trip at rest', () => {
    expect(scalesOf(60, liftAt('snap', 1.5).acceleration).reading).toBeCloseTo(0);
    for (const trip of ['up', 'down', 'snap'] as const) expect(Math.abs(liftAt(trip, tripDuration(trip)).velocity)).toBeLessThan(0.05);
  });
});
