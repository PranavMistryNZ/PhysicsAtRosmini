import { describe, expect, it } from 'vitest';
import { correctedCount, expectedCountPerMinute, readingLabel, recordReading, revealText } from './radiation';

describe('radiation lab counts', () => {
  it('counts only background behind lead for a beta source', () => {
    expect(expectedCountPerMinute(['b'], 'pb', false)).toBe(30);
  });

  it('lets beta through paper but stops alpha completely', () => {
    expect([Math.round(expectedCountPerMinute(['b'], 'paper', false)), expectedCountPerMinute(['a'], 'paper', false)]).toEqual([657, 30]);
  });

  it('bends beta away from the counter in a magnetic field but not gamma', () => {
    expect([Math.round(expectedCountPerMinute(['b'], 'none', true)), expectedCountPerMinute(['g'], 'none', true)]).toEqual([49, 450]);
  });

  it('never reports a negative corrected count', () => {
    expect([correctedCount(12), correctedCount(680)]).toEqual([0, 650]);
  });
});

describe('radiation lab record', () => {
  it('replaces the earlier reading for the same absorber and field', () => {
    const first = recordReading([], { label: readingLabel('paper', false), count: 600 });
    const second = recordReading(first, { label: readingLabel('paper', false), count: 640 });

    expect(second).toEqual([{ label: 'Paper', count: 640 }]);
  });

  it('labels a reading taken with the field on', () => {
    expect(readingLabel('al', true)).toBe('Aluminium, 3 mm + field');
  });

  it('names every radiation of the mystery source when revealed', () => {
    expect(revealText(['a', 'g'])).toBe('The mystery source emits alpha and gamma. Did your readings show that?');
  });
});
