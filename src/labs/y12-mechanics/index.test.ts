import { describe, expect, it } from 'vitest';
import definition from './index';

describe('Y12 Mechanics lab definition', () => {
  it('keeps the topic and view ids of the old lab in order', () => {
    const ids = definition.topics.map((topic) => [topic.id, topic.views.map((view) => view.id)]);

    expect(ids).toEqual([
      ['map', ['summary', 'skills', 'formulas', 'terms', 'rearrange', 'numbers', 'challenge', 'explain', 'exam']],
      ['launch', ['intro', 'graphs', 'vertical', 'stopping', 'clinic', 'check', 'problems']],
      ['vec', ['intro', 'lab', 'relvel', 'check']],
      ['thrust', ['intro', 'newton', 'vectors', 'ramp', 'lift', 'torque', 'bridges', 'springs', 'practicals', 'check', 'problems']],
      ['dock', ['intro', 'collide', 'impulse', 'check', 'problems']],
      ['proj', ['intro', 'lab', 'check', 'problems']],
      ['orbit', ['intro', 'lab', 'derive', 'practical', 'clinic', 'check', 'problems']],
      ['fuel', ['intro', 'lab', 'launcher', 'power', 'clinic', 'check', 'problems']],
    ]);
  });

  it('gives the search a source for every view', async () => {
    const sources = await definition.loadSearchSources();
    const views = definition.topics.flatMap((topic) => topic.views.map((view) => `${topic.id}/${view.id}`));

    expect(Object.keys(sources).sort()).toEqual(views.sort());
  });
});
