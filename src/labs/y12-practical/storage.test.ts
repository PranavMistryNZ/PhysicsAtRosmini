import { beforeEach, describe, expect, it } from 'vitest';
import { writeValue } from '../../progress/storage';
import { ratingId } from './scope';
import { bestScoreKey, INVESTIGATION_KEY, newInvestigation, parseInvestigation, RATINGS_KEY, REARRANGED_KEY, snapshot } from './storage';

describe('Saved investigation', () => {
  const fresh = newInvestigation('pendulum', 42);

  it('keeps a new investigation through a save and load', () => {
    expect(parseInvestigation(JSON.parse(JSON.stringify(fresh)))).toEqual(fresh);
  });

  it('keeps the answers a student has given', () => {
    const worked = { ...fresh, step: 'gradient', unitFactor: '0.1', iv: 'length', transform: 'sqrt', gradient: '2.0', writing: { comparison: 'text' }, selfMarked: ['comparison'], excluded: [0.2] } as const;

    expect(parseInvestigation(JSON.parse(JSON.stringify(worked)))).toEqual(worked);
  });

  it('stores under a key this lab owns', () => {
    expect(INVESTIGATION_KEY).toBe('y12prac-investigation');
  });

  it.each([
    ['not an object', 'text'],
    ['an array', []],
    ['an unknown experiment', { ...fresh, experiment: 'rocket' }],
    ['an unknown step', { ...fresh, step: 'finish' }],
    ['an unknown transform', { ...fresh, transform: 'cube' }],
    ['an unknown writing id', { ...fresh, writing: { essay: 'text' } }],
    ['a writing that is not text', { ...fresh, writing: { physics: 3 } }],
    ['a seed that is not a number', { ...fresh, seed: '42' }],
    ['no repeats', { ...fresh, repeats: 0 }],
    ['too many repeats', { ...fresh, repeats: 4 }],
    ['IV values that are not numbers', { ...fresh, ivValues: [0.2, 'x'] }],
    ['a name that is not text', { ...fresh, iv: 5 }],
    ['a unit factor that is not text', { ...fresh, unitFactor: 0.1 }],
    ['an unknown self-marked id', { ...fresh, selfMarked: ['essay'] }],
  ])('rejects %s', (_name, saved) => {
    expect(parseInvestigation(saved)).toBeUndefined();
  });
});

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
