import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { lazy } from 'react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LabDefinition } from '../labs/LabDefinition';
import { fakeDefinition, labMeta } from '../test/fakeLab';
import { routes } from './router';

type GtagWindow = Window & { dataLayer?: ArrayLike<unknown>[] };

const lab = labMeta('y13modern');

const pageViews = () =>
  ((window as GtagWindow).dataLayer ?? [])
    .map((entry) => Array.from(entry))
    .filter(([command, name]) => command === 'event' && name === 'page_view')
    .map(([, , details]) => details as { page_path: string; page_title: string });

const visit = (path: string) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);

  return router;
};

const openLab = (definition: LabDefinition) => {
  Object.assign(lab, { load: async () => ({ default: definition }) });
};

beforeEach(() => {
  vi.stubEnv('PROD', true);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  (window as GtagWindow).dataLayer = [];
  openLab(fakeDefinition());
});

afterEach(() => {
  Reflect.deleteProperty(lab, 'load');
  vi.unstubAllEnvs();
  delete (window as GtagWindow).dataLayer;
});

describe('page views', () => {
  it('sends one event for the first page, with its own title', async () => {
    visit('/');
    await screen.findByRole('heading', { name: 'Physics@Rosmini' });

    await waitFor(() => expect(pageViews()).toEqual([expect.objectContaining({ page_path: '/', page_title: 'Physics@Rosmini' })]));
  });

  it('sends one event for a navigation, titled for the new page, even through a redirect from a short lab address', async () => {
    visit('/');
    await userEvent.click(await screen.findByRole('link', { name: 'Modern Physics' }));
    await screen.findByText('Content of Intro');

    await waitFor(() =>
      expect(pageViews().map((view) => [view.page_path, view.page_title])).toEqual([
        ['/', 'Physics@Rosmini'],
        ['/y13/modern/first/intro', 'Intro - Modern Physics - Physics@Rosmini'],
      ]),
    );
  });

  it('counts the page not found shown for a topic that does not exist', async () => {
    visit('/y13/modern/nothing/intro');
    await screen.findByRole('heading', { name: 'Page not found' });

    await waitFor(() => expect(pageViews().map((view) => view.page_title)).toEqual(['Page not found - Physics@Rosmini']));
  });

  it('counts the error page shown when a lab fails to download', async () => {
    Object.assign(lab, { load: () => Promise.reject(new Error('network down')) });
    visit('/y13/modern/first/intro');
    await screen.findByRole('heading', { name: 'This page could not load' });

    await waitFor(() => expect(pageViews().map((view) => view.page_title)).toEqual(['Page failed to load - Physics@Rosmini']));
  });

  it('is titled for the new view while its content is still downloading', async () => {
    let finish: () => void = () => {};
    const slow = fakeDefinition();
    const slowView = { id: 'slow', title: 'Slow view', Content: lazy(() => new Promise<{ default: () => string }>((resolve) => (finish = () => resolve({ default: () => 'Slow text' })))) };
    openLab({ ...slow, topics: [{ ...slow.topics[0], views: [slow.topics[0].views[0], slowView] }, ...slow.topics.slice(1)] });
    const router = visit('/y13/modern/first/intro');
    await screen.findByText('Content of Intro');

    await act(() => router.navigate('/y13/modern/first/slow'));
    expect(screen.queryByText('Slow text')).toBeNull();
    await act(async () => finish());

    await waitFor(() =>
      expect(pageViews().map((view) => view.page_title)).toEqual(['Intro - Modern Physics - Physics@Rosmini', 'Slow view - Modern Physics - Physics@Rosmini']),
    );
  });
});
