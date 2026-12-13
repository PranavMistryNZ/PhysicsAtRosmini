import { beforeEach, describe, expect, it } from 'vitest';
import { writeValue } from '../../progress/storage';
import { scopeGroups } from './scope';
import { SCOPE_KEY, snapshot } from './storage';

describe('Modern physics snapshot', () => {
  beforeEach(() => localStorage.clear());

  it('counts every statement and nothing rated when no ratings are saved', () => {
    expect(snapshot()).toEqual({ conf: 0, get: 0, not: 0, total: 17, weak: [], hist: [], ceoDone: 0, ceoSum: 0, spot: null });
  });

  it('keeps the statement order of the old site: ids are group.item', () => {
    expect(scopeGroups.map((group) => group.items.map((item) => item.ratingId))).toEqual([
      ['0.0', '0.1', '0.2', '0.3', '0.4', '0.5'],
      ['1.0', '1.1', '1.2', '1.3', '1.4'],
      ['2.0', '2.1', '2.2', '2.3', '2.4', '2.5'],
    ]);
  });

  it('counts only an explicit zero as not yet, and lists not yet first', () => {
    writeValue(SCOPE_KEY, { '0.0': 1, '0.1': 0, '1.0': 2, '2.3': 0 });

    const { conf, get, not, weak } = snapshot();

    expect({ conf, get, not }).toEqual({ conf: 1, get: 1, not: 2 });
    expect(weak).toHaveLength(3);
    expect(weak?.[0]).toMatch(/^Not yet: Use the binding energy per nucleon curve/);
    expect(weak?.[1]).toMatch(/^Not yet: Describe the observations/);
    expect(weak?.[2]).toMatch(/^Getting there: Use E = hf and c = f/);
  });

  it('ignores bad saved ratings and keeps the good ones', () => {
    writeValue(SCOPE_KEY, { '0.0': 2, '0.1': 7, '0.2': 'x' });

    expect(snapshot()).toMatchObject({ conf: 1, get: 0, not: 0 });
  });
});
