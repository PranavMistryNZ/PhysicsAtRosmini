import { describe, expect, it } from 'vitest';
import definition from './index';

describe('Y12 Practical lab definition', () => {
  it('keeps the topic and view ids of the old lab in order', () => {
    const ids = definition.topics.map((topic) => [topic.id, topic.views.map((view) => view.id)]);

    expect(ids).toEqual([
      ['map', ['summary', 'scope', 'standard', 'rearrange', 'challenge', 'terms']],
      ['err', ['intro', 'check']],
      ['lin', ['intro', 'plotter', 'problems', 'snell']],
      ['nonlin', ['trolley', 'linearise', 'shapes', 'experiment', 'range', 'graphs', 'problems', 'writeup', 'check']],
      ['hw', ['light', 'bung', 'revision', 'excel', 'pole']],
    ]);
  });

  it('gives the search a source for every view', async () => {
    const sources = await definition.loadSearchSources();
    const views = definition.topics.flatMap((topic) => topic.views.map((view) => `${topic.id}/${view.id}`));

    expect(Object.keys(sources).sort()).toEqual(views.sort());
  });
});
