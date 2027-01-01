import { describe, expect, it } from 'vitest';
import definition from './index';
import { SCOPE, SCOPE_TOPICS } from './scope';

describe('Y12 Mechanics lab definition', () => {
  it('lists five topics with their views in order', () => {
    const ids = definition.topics.map((topic) => [topic.id, topic.views.map((view) => view.id)]);

    expect(ids).toEqual([
      ['map', ['summary', 'formulas', 'terms', 'rearrange', 'skills', 'challenge', 'explain', 'exam', 'worksheet']],
      ['launch', ['vectors', 'intro', 'graphs', 'vertical', 'stopping', 'projectiles', 'practice', 'worksheet']],
      ['thrust', ['intro', 'forces', 'torque', 'springs', 'practicals', 'practice', 'worksheet']],
      ['orbit', ['intro', 'lab', 'derive', 'practical', 'practice', 'worksheet']],
      ['dock', ['intro', 'collide', 'energy', 'practice', 'worksheet']],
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

  it('links every checklist statement to a live view, not a moved one', () => {
    const views = new Set(definition.topics.flatMap((topic) => topic.views.map((view) => `${topic.id}/${view.id}`)));
    const links = SCOPE_TOPICS.flatMap((topic) => SCOPE[topic].map(({ to }) => to));

    expect(links.filter((to) => !views.has(to))).toEqual([]);
  });
});
