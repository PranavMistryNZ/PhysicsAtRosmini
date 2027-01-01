import { describe, expect, it } from 'vitest';
import definition from './index';

describe('Y12 Nuclear lab definition', () => {
  it('keeps the topic and view ids of the old lab, with the exam tabs last on the course map', () => {
    const ids = definition.topics.map((topic) => [topic.id, topic.views.map((view) => view.id)]);

    expect(ids).toEqual([
      ['map', ['summary', 'scope', 'formulas', 'terms', 'skills', 'challenge', 'worksheet']],
      ['atom', ['intro', 'foil', 'isotopes', 'check', 'problems', 'worksheet']],
      ['radio', ['intro', 'pen', 'uses', 'equations', 'halflife', 'graph', 'check', 'problems', 'worksheet']],
      ['energy', ['intro', 'chain', 'clinic', 'bind', 'station', 'check', 'problems', 'worksheet']],
    ]);
  });

  it('gives the search a source for every view', async () => {
    const sources = await definition.loadSearchSources();
    const views = definition.topics.flatMap((topic) => topic.views.map((view) => `${topic.id}/${view.id}`));

    expect(Object.keys(sources).sort()).toEqual(views.sort());
  });
});
