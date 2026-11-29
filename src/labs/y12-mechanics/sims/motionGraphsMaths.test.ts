import { describe, expect, it } from 'vitest';
import { distanceAt, graphNote, positionAt, turnTime } from './motionGraphsMaths';

describe('motion graph equations', () => {
  it('counts the way back as extra distance after the rover turns', () => {
    const journey = { vi: 8, a: -2, duration: 8 };

    expect(turnTime(journey)).toBe(4);
    expect(positionAt(journey, 8)).toBe(0);
    expect(distanceAt(journey, 8)).toBe(32);
    expect(graphNote(journey)).toContain('reverses');
  });

  it('never turns when parked or at constant velocity', () => {
    expect(turnTime({ vi: 4, a: 0, duration: 6 })).toBe(-1);
    expect(graphNote({ vi: 0, a: 0, duration: 6 })).toContain('Parked');
  });
});
