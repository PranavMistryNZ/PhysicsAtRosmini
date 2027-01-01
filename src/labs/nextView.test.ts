import { describe, expect, it } from 'vitest';
import { fakeDefinition } from '../test/fakeLab';
import { nextView } from './viewNumber';

const { topics } = fakeDefinition();
const [first, second] = topics;
if (!second) throw new Error('test setup: the fake lab has two topics');

const idsOf = (next: ReturnType<typeof nextView>) => next && `${next.topic.id}/${next.view.id}`;

describe('nextView', () => {
  it('gives the next tab of the same topic', () => {
    expect(idsOf(nextView(topics, first, first.views[0]))).toBe('first/model');
  });

  it('runs on to the first view of the next topic after the last tab', () => {
    const lastView = first.views.at(-1) ?? first.views[0];

    expect(idsOf(nextView(topics, first, lastView))).toBe('second/only');
  });

  it('gives nothing after the last view of the lab', () => {
    expect(nextView(topics, second, second.views[0])).toBeUndefined();
  });
});
