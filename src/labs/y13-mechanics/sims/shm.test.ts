import { describe, expect, it } from 'vitest';
import { derive, momentAt, type ShmParams } from './shm';

const heavilyDamped: ShmParams = { mode: 'spring', m: 0.5, k: 20, l: 1, A: 0.1, b: 1 };

describe('momentAt', () => {
  it('releases a damped spring from rest at full amplitude', () => {
    const start = momentAt(derive(heavilyDamped), 0);

    expect(start.x).toBeCloseTo(0.1, 10);
    expect(start.v).toBeCloseTo(0, 10);
  });

  it('keeps the velocity equal to the slope of the displacement', () => {
    const d = derive(heavilyDamped);
    const t = 0.3;
    const dt = 1e-6;
    const slope = (momentAt(d, t + dt).x - momentAt(d, t - dt).x) / (2 * dt);

    expect(momentAt(d, t).v).toBeCloseTo(slope, 5);
  });
});
