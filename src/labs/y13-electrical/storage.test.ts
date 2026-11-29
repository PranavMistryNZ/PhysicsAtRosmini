import { beforeEach, describe, expect, it } from 'vitest';
import { writeValue } from '../../progress/storage';
import { scopeGroups } from './scope';
import { CEO_KEY, EXAM_HISTORY_KEY, SCOPE_KEY, SPOT_KEY, snapshot } from './storage';

describe('Electrical systems snapshot', () => {
  beforeEach(() => localStorage.clear());

  it('has no ratings, exams or answer practice when nothing is saved', () => {
    expect(snapshot()).toMatchObject({ conf: 0, get: 0, not: 0, weak: [], hist: [], ceoDone: 0, ceoSum: 0, spot: null });
  });

  it('reads a scope string saved by the old site', () => {
    localStorage.setItem(SCOPE_KEY, JSON.stringify({ '0.0': 2, '0.1': 0, '1.0': 1 }));

    expect(snapshot()).toMatchObject({ conf: 1, get: 1, not: 1 });
  });

  it('counts answer practice questions and marks, and the spot-the-mistake best', () => {
    writeValue(CEO_KEY, { 0: 3, 4: 2 });
    writeValue(SPOT_KEY, 5);

    expect(snapshot()).toMatchObject({ ceoDone: 2, ceoSum: 5, spot: 5 });
  });

  it('keeps well-formed exam records and drops the rest', () => {
    const good = { d: '2025-01-01', timed: true, q: ['DC'], g: ['Merit'] };
    writeValue(EXAM_HISTORY_KEY, [good, { d: 4 }, 'x']);

    expect(snapshot().hist).toEqual([good]);
  });

  it('keeps the rating ids of the old site: group.item', () => {
    expect(scopeGroups.every((group, g) => group.items.every((item, i) => item.ratingId === `${g}.${i}`))).toBe(true);
  });
});
