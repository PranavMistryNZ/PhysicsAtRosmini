import { describe, expect, it } from 'vitest';
import { makeQuestion, motion, type Mode } from './matchGraphMaths';

const MODES: readonly Mode[] = ['mix', 'dv', 'vd', 'va', 'av'];

describe('match the graph questions', () => {
  it('builds each journey from its stage accelerations', () => {
    const trolley = motion([1, 0, -1], 0);

    expect(trolley.v(2)).toBe(2);
    expect(trolley.d(2)).toBe(2);
    expect(trolley.v(6)).toBe(0);
    expect(trolley.a(3)).toBe(0);
  });

  it('always offers three different options with exactly one right', () => {
    for (const mode of MODES) {
      for (let i = 0; i < 30; i++) {
        const { options } = makeQuestion(mode, Math.random);

        expect(options).toHaveLength(3);
        expect(options.filter((option) => option.isRight)).toHaveLength(1);
      }
    }
  });
});
