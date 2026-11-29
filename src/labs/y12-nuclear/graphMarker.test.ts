import { describe, expect, it } from 'vitest';
import { isAtEnd, played, withHalfLife, withTime } from './graphMarker';

describe('half-life graph marker', () => {
  it('stays on the plot when the half-life is lowered under it', () => {
    const atEnd = { time: 12 * 5, halfLife: 12 };

    expect(withHalfLife(atEnd, 4).time).toBeLessThanOrEqual(5 * 4);
  });

  it('keeps its time when the half-life is raised', () => {
    expect(withHalfLife({ time: 10, halfLife: 4 }, 12).time).toBe(10);
  });

  it('cannot be dragged past five half-lives or before zero', () => {
    const marker = { time: 0, halfLife: 4 };

    expect([withTime(marker, 99).time, withTime(marker, -3).time]).toEqual([20, 0]);
  });

  it('stops playing at the end of the graph', () => {
    const marker = played({ time: 19, halfLife: 4 }, 10);

    expect([marker.time, isAtEnd(marker)]).toEqual([20, true]);
  });
});
