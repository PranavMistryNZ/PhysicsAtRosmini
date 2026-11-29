import { beforeEach, describe, expect, it } from 'vitest';
import { writeValue } from '../../progress/storage';
import { ratingId } from './scope';
import { bestScoreKey, RATINGS_KEY, REARRANGED_KEY, snapshot } from './storage';

describe('Practical investigation snapshot', () => {
  beforeEach(() => localStorage.clear());

  it('reports nothing rated, no scores and no formulae when nothing is saved', () => {
    const { conf, get, not, quiz, rr } = snapshot();

    expect({ conf, get, not, rr }).toEqual({ conf: 0, get: 0, not: 0, rr: 0 });
    expect(quiz?.every(([, best]) => best === null)).toBe(true);
    expect(quiz).toHaveLength(5);
  });

  it('reads saved ratings, best scores and the formulae done', () => {
    writeValue(RATINGS_KEY, { [ratingId('err', 0)]: 2, [ratingId('lin', 0)]: 0 });
    writeValue(bestScoreKey('mixed'), 7);
    writeValue(REARRANGED_KEY, { a: 1, b: 1, c: 1 });

    const { conf, not, quiz, rr } = snapshot();

    expect({ conf, not, rr }).toEqual({ conf: 1, not: 1, rr: 3 });
    expect(quiz?.[0]).toEqual(['Mixed challenge', 7, 10]);
  });

  it('leaves the keys of other labs alone', () => {
    localStorage.setItem('y12nuc-ratings', '"keep"');
    snapshot();

    expect(localStorage.getItem('y12nuc-ratings')).toBe('"keep"');
  });
});
