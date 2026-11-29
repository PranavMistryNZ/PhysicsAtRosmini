import { lazy } from 'react';
import type { LabDefinition, LabView } from '../labs/LabDefinition';
import { labs, type LabId, type LabMeta } from '../labs/catalog';
import type { LabSnapshot } from '../progress/summary';

export const labMeta = (id: LabId): LabMeta => {
  const found = labs.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`test setup: no lab ${id}`);

  return found;
};

export const EMPTY_SNAPSHOT: LabSnapshot = { total: 10, conf: 0, get: 0, not: 0 };

export const fakeView = (id: string, title: string, text = `Content of ${title}`): LabView => ({
  id,
  title,
  Content: lazy(async () => ({ default: () => text })),
});

/** A view that stays downloading until finish() is called, or fails when fail() is called. */
export const deferredView = (id: string, title: string) => {
  let settle: { finish: () => void; fail: (error: Error) => void } | undefined;
  const view: LabView = {
    id,
    title,
    Content: lazy(
      () =>
        new Promise<{ default: () => string }>((resolve, reject) => {
          settle = { finish: () => resolve({ default: () => `Content of ${title}` }), fail: reject };
        }),
    ),
  };

  return {
    view,
    finish: () => settle?.finish(),
    fail: (error: Error) => settle?.fail(error),
  };
};

/** A small lab with two topics, for tests of the shared layout, router and publishing. */
export const fakeDefinition = (snapshot: () => LabSnapshot = () => EMPTY_SNAPSHOT, extraView?: LabView): LabDefinition => ({
  eyebrow: 'Test lab',
  details: ['Line one'],
  topics: [
    {
      id: 'first',
      title: 'First topic',
      railLabel: 'First',
      color: { dark: '#f2d16b', light: '#8a6a00' },
      views: [fakeView('intro', 'Intro'), fakeView('model', 'Model'), ...(extraView ? [extraView] : [])],
    },
    { id: 'second', title: 'Second topic', railLabel: 'Second', color: { dark: '#87bbec', light: '#214f88' }, views: [fakeView('only', 'Only view')] },
  ],
  snapshot,
  loadSearchSources: async () => ({ 'first/intro': 'Waves carry energy', 'second/only': 'Standing waves have nodes' }),
});
