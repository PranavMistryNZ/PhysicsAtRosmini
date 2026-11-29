import { describe, expect, it } from 'vitest';
import { addTiming, timedTenths, trolleyPreset, trueTime } from './trolley';

describe('trolley timings', () => {
  it('takes the true time from d = at^2 / 2', () => {
    expect(trueTime(0.6, 2)).toBeCloseTo(2, 5);
  });

  it('hands the plotter the origin and the mean time for each distance', () => {
    const timings = addTiming(addTiming(addTiming({}, 6, 2.1), 6, 2.3), 2, 1.1);
    const preset = trolleyPreset(timings, 1);

    expect(timedTenths(timings)).toEqual([2, 6]);
    expect(preset.x).toEqual([0, 0.2, 0.6]);
    expect(preset.y).toEqual([0, 1.1, 2.2]);
    expect(preset.transform).toBe('sqrt');
    expect(preset.hint).toContain('1 block.');
  });
});
