import { describe, expect, it } from 'vitest';
import definition from './index';

describe('Y12 Practical lab definition', () => {
  it('keeps the topic and view ids of the old lab, with the exam tabs last on the course map', () => {
    const ids = definition.topics.map((topic) => [topic.id, topic.views.map((view) => view.id)]);

    expect(ids).toEqual([
      ['map', ['summary', 'scope', 'standard', 'rearrange', 'terms', 'challenge']],
      ['err', ['intro', 'check']],
      ['lin', ['intro', 'plotter', 'problems', 'snell']],
      ['nonlin', ['linearise', 'shapes', 'investigate', 'graphs', 'problems', 'writeup', 'check']],
      ['hw', ['light', 'bung', 'revision', 'excel', 'pole']],
    ]);
  });

  it('gives the search a source for every view', async () => {
    const sources = await definition.loadSearchSources();
    const views = definition.topics.flatMap((topic) => topic.views.map((view) => `${topic.id}/${view.id}`));

    expect(Object.keys(sources).sort()).toEqual(views.sort());
  });

  it('sends every moved address to a view that exists, and never shadows a live address', () => {
    const topics = new Map(definition.topics.map((topic) => [topic.id, topic]));
    const views = new Set(definition.topics.flatMap((topic) => topic.views.map((view) => `${topic.id}/${view.id}`)));

    for (const [from, to] of Object.entries(definition.moved ?? {})) {
      expect(views.has(to), `${from} -> ${to}`).toBe(true);
      expect(views.has(from) || topics.has(from), `${from} is still live`).toBe(false);
    }
  });
});
