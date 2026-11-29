import { describe, expect, it } from 'vitest';
import { KEY_TERM_GROUPS } from './keyTermData';

describe('key terms', () => {
  it('holds 25 terms in three groups of 11, 8 and 6', () => {
    expect(KEY_TERM_GROUPS.map((group) => group.terms.length)).toEqual([11, 8, 6]);
  });
});
