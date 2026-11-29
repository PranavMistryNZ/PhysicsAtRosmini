import { describe, expect, it } from 'vitest';
import { crossingNote, landingText, motionOf, verdictOf } from './relativeVelocityMaths';

describe('relative velocity equations', () => {
  it('drifts by current times crossing time when pointing straight across', () => {
    const motion = motionOf('river', 4, 3, 0);

    expect(motion.time).toBeCloseTo(15);
    expect(motion.drift).toBeCloseTo(45);
  });

  it('lands directly opposite when sin(theta) = current over speed, aimed upstream', () => {
    const upstream = -(Math.asin(3 / 4) * 180) / Math.PI;

    expect(Math.abs(motionOf('river', 4, 3, upstream).drift)).toBeLessThan(1e-9);
    expect(landingText('river', 0)).toBe('directly opposite');
    expect(crossingNote('river', 4, 5, 0)).toContain('frac');
  });

  it('accepts a landing within five percent of the crossing width', () => {
    expect(verdictOf('river', 45, 45 + 2).isOnTarget).toBe(true);
    expect(verdictOf('river', 45, 45 + 10).isOnTarget).toBe(false);
  });
});
