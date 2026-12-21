import { describe, expect, it } from 'vitest';
import { mechSummary, wavesSummary } from '../pageTestHelpers';
import { studentYear } from './studentYear';

describe('studentYear', () => {
  it('is the year of the most recently used lab when both years have work', () => {
    const summaries = { y13waves: wavesSummary, y12mech: { ...mechSummary, t: (wavesSummary.t ?? 0) + 1 } };

    expect(studentYear(summaries, new Set())).toBe(12);
  });

  it('is the year of a lab with saved data but no summary yet', () => {
    expect(studentYear({}, new Set(['y13modern']))).toBe(13);
  });

  it('is undefined for a student with nothing saved', () => {
    expect(studentYear({}, new Set())).toBeUndefined();
  });
});
