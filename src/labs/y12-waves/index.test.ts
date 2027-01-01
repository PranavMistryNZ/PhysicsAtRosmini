import { describe, expect, it } from 'vitest';
import definition from './index';

describe('Y12 Waves lab definition', () => {
  it('keeps the topic and view ids of the old lab, with the exam tabs and worksheets last on the course map', () => {
    const ids = definition.topics.map((topic) => [topic.id, topic.views.map((view) => view.id)]);

    expect(ids).toEqual([
      ['map', ['summary', 'scope', 'formulas', 'terms', 'rearrange', 'skills', 'challenge', 'explain', 'exam', 'worksheet']],
      ['wave', ['intro', 'machine', 'ripple', 'interfere', 'refract', 'pulses', 'standing', 'check', 'problems', 'worksheet']],
      ['mirror', ['intro', 'bench', 'check', 'problems', 'worksheet']],
      ['refr', ['intro', 'snell', 'lens', 'draw', 'dispersion', 'check', 'problems', 'worksheet']],
    ]);
  });

  it('gives the search a source for every view', async () => {
    const sources = await definition.loadSearchSources();
    const views = definition.topics.flatMap((topic) => topic.views.map((view) => `${topic.id}/${view.id}`));

    expect(Object.keys(sources).sort()).toEqual(views.sort());
  });
});
