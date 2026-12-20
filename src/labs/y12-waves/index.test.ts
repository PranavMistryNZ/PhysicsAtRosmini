import { describe, expect, it } from 'vitest';
import definition from './index';

describe('Y12 Waves lab definition', () => {
  it('keeps the topic and view ids of the old lab in order', () => {
    const ids = definition.topics.map((topic) => [topic.id, topic.views.map((view) => view.id)]);

    expect(ids).toEqual([
      ['map', ['summary', 'scope', 'skills', 'formulas', 'terms', 'rearrange', 'challenge', 'explain', 'exam']],
      ['wave', ['intro', 'machine', 'ripple', 'interfere', 'refract', 'pulses', 'standing', 'check', 'problems']],
      ['mirror', ['intro', 'bench', 'check', 'problems']],
      ['refr', ['intro', 'snell', 'lens', 'dispersion', 'check', 'problems']],
    ]);
  });

  it('gives the search a source for every view', async () => {
    const sources = await definition.loadSearchSources();
    const views = definition.topics.flatMap((topic) => topic.views.map((view) => `${topic.id}/${view.id}`));

    expect(Object.keys(sources).sort()).toEqual(views.sort());
  });
});
