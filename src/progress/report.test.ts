import { afterEach, describe, expect, it, vi } from 'vitest';
import { decode } from './codes';
import fixtures from './fixtures/legacy-codes.json';
import { report } from './report';

afterEach(() => {
  vi.useRealTimers();
});

describe('report', () => {
  it('matches the text the old site made for the same progress code', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(fixtures.fixedTime);
    const { n, s } = await decode(fixtures.pr1);

    expect(report(n, s, fixtures.pr1)).toBe(fixtures.report);
  });

  it('says when no name was given and nothing is started', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(fixtures.fixedTime);

    const text = report('', {});

    expect(text).toContain('Student: (no name given)');
    expect(text).toContain('Not started yet: Year 13 Wave Systems');
  });
});
