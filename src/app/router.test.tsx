import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LabDefinition } from '../labs/LabDefinition';
import type { LabSnapshot } from '../progress/summary';
import { writeValue } from '../progress/storage';
import { deferredView, fakeDefinition, labMeta } from '../test/fakeLab';
import { routes } from './router';

const lab = labMeta('y13modern');

// jsdom applies the rules inside every media query, so it always sees the field behind the short screen icon until that is clicked.
const openSearchBox = async () => {
  const icon = await screen.findByRole('button', { name: 'Open search' }).catch(() => undefined);
  if (icon) await userEvent.click(icon);

  return screen.findByRole('searchbox', { name: 'Search this lab' });
};

const openLab = (load: () => Promise<{ default: LabDefinition }>) => {
  Object.assign(lab, { load });
};

const visit = (path: string) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);

  return router;
};

beforeEach(() => {
  openLab(async () => ({ default: fakeDefinition() }));
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  Reflect.deleteProperty(lab, 'load');
  vi.restoreAllMocks();
});

describe('lab address', () => {
  it('redirects a bare lab address to its first topic and view without adding history', async () => {
    const router = visit('/y13/modern');

    expect(await screen.findByText('Content of Intro')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/y13/modern/first/intro');
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it('redirects a topic address to the first view of that topic', async () => {
    const router = visit('/y13/modern/second');

    expect(await screen.findByText('Content of Only view')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/y13/modern/second/only');
  });

  it.each([
    ['an old topic and view', '/y13/modern/old/view'],
    ['an old topic', '/y13/modern/old'],
  ])('replaces %s with its new address without adding history', async (_name, path) => {
    openLab(async () => ({ default: { ...fakeDefinition(), moved: { 'old/view': 'first/model', old: 'first/model' } } }));
    const router = visit(path);

    expect(await screen.findByText('Content of Model')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/y13/modern/first/model');
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it.each([
    ['an unknown year', '/y99/modern/first/intro'],
    ['an unknown lab', '/y13/nothing/first/intro'],
    ['an unknown topic', '/y13/modern/nothing/intro'],
    ['an unknown view', '/y13/modern/first/nothing'],
    ['a lab not yet moved onto the app', '/y13/waves/first/intro'],
    ['an unknown page', '/nothing/at/all/really/deep'],
  ])('shows page not found for %s', async (_name, path) => {
    visit(path);

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('goes Back to the previous view after opening another tab', async () => {
    const router = visit('/y13/modern/first/intro');
    await screen.findByText('Content of Intro');

    await userEvent.click(screen.getByRole('link', { name: '0.2 Model' }));
    expect(await screen.findByText('Content of Model')).toBeInTheDocument();

    await act(() => router.navigate(-1));

    expect(await screen.findByText('Content of Intro')).toBeInTheDocument();
  });

  it('marks the open tab and topic as the current page', async () => {
    visit('/y13/modern/first/model');
    await screen.findByText('Content of Model');

    expect(screen.getByRole('link', { name: '0.2 Model' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: '0 First' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: '1 Second' })).not.toHaveAttribute('aria-current');
  });
});

describe('the Scholarship address', () => {
  const scholLab = labMeta('schol');

  afterEach(() => Reflect.deleteProperty(scholLab, 'load'));

  it('opens /scholarship/physics at the first view of the lab', async () => {
    Object.assign(scholLab, { load: async () => ({ default: fakeDefinition() }) });
    const router = visit('/scholarship/physics');

    expect(await screen.findByText('Content of Intro')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/scholarship/physics/first/intro');
  });

  it('shows page not found for the old style /yschol address', async () => {
    Object.assign(scholLab, { load: async () => ({ default: fakeDefinition() }) });
    visit('/yschol/physics/first/intro');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

describe('leading a new student through the lab', () => {
  it('shows how to use the lab on the first view only', async () => {
    visit('/y13/modern/first/intro');
    expect(await screen.findByRole('heading', { name: 'How to use this lab' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: '0.2 Model' }));
    await screen.findByText('Content of Model');

    expect(screen.queryByRole('heading', { name: 'How to use this lab' })).toBeNull();
  });

  it('opens the next tab in order, then the first view of the next topic', async () => {
    visit('/y13/modern/first/intro');
    await screen.findByText('Content of Intro');

    await userEvent.click(screen.getByRole('link', { name: 'Next: 0.2 Model →' }));
    await screen.findByText('Content of Model');
    await userEvent.click(screen.getByRole('link', { name: 'Next: 1.1 Only view →' }));

    expect(await screen.findByText('Content of Only view')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Next:/ })).toBeNull();
  });
});

describe('opening a view that is still downloading', () => {
  it('shows loading in the pane while the header and rail stay in place, instead of keeping the old view', async () => {
    const slow = deferredView('slow', 'Slow view');
    openLab(async () => ({ default: fakeDefinition(undefined, slow.view) }));
    visit('/y13/modern/first/intro');
    await screen.findByText('Content of Intro');

    await userEvent.click(screen.getByRole('link', { name: '0.3 Slow view' }));

    expect(await screen.findByRole('progressbar', { name: 'Loading' })).toBeInTheDocument();
    expect(screen.queryByText('Content of Intro')).toBeNull();
    expect(screen.getByRole('navigation', { name: 'Modern Physics topics' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '0.3 Slow view' })).toHaveAttribute('aria-current', 'page');

    await act(async () => slow.finish());

    expect(await screen.findByText('Content of Slow view')).toBeInTheDocument();
  });
});

describe('moving to another lab', () => {
  const otherLab = labMeta('y13mech');

  const labWith = (searchText: string, snapshot?: () => LabSnapshot): LabDefinition => ({
    ...fakeDefinition(snapshot),
    loadSearchSources: async () => ({ 'first/intro': searchText }),
  });

  afterEach(() => Reflect.deleteProperty(otherLab, 'load'));

  it('searches the new lab, not the text of the lab left behind', async () => {
    openLab(async () => ({ default: labWith('alpha lesson') }));
    Object.assign(otherLab, { load: async () => ({ default: labWith('beta lesson') }) });
    const router = visit('/y13/modern/first/intro');
    await userEvent.type(await openSearchBox(), 'lesson');
    await screen.findByRole('link', { name: 'First topic: 0.1 Intro' });

    await act(() => router.navigate('/y13/mechanics/first/intro'));
    await userEvent.type(await openSearchBox(), 'beta');

    expect(await screen.findByRole('link', { name: 'First topic: 0.1 Intro' })).toHaveAttribute('href', '/y13/mechanics/first/intro');
  });

  it('still publishes the summary of the lab left behind', async () => {
    openLab(async () => ({ default: labWith('alpha', () => ({ total: 10, conf: 4, get: 0, not: 0 })) }));
    Object.assign(otherLab, { load: async () => ({ default: labWith('beta') }) });
    const router = visit('/y13/modern/first/intro');
    await screen.findByText('Content of Intro');
    localStorage.removeItem('site-sum-y13modern');
    writeValue('modern-scope', { a: 1 });

    await act(() => router.navigate('/y13/mechanics/first/intro'));
    await screen.findByText('Content of Intro');

    expect(JSON.parse(localStorage.getItem('site-sum-y13modern') ?? 'null')).toMatchObject({ id: 'y13modern', conf: 4 });
  });
});

describe('scroll position', () => {
  it('is restored when going Back to a view, and a new view starts at the top', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo');
    const router = visit('/y13/modern/first/intro');
    await screen.findByText('Content of Intro');

    Object.defineProperty(window, 'scrollY', { value: 400, configurable: true });
    await userEvent.click(screen.getByRole('link', { name: '0.2 Model' }));
    await screen.findByText('Content of Model');
    expect(scrollTo).toHaveBeenLastCalledWith(0, 0);

    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
    await act(() => router.navigate(-1));
    await screen.findByText('Content of Intro');

    expect(scrollTo).toHaveBeenLastCalledWith(0, 400);
  });
});

describe('a view that fails to download', () => {
  it('shows a reload page and reports the error to the console', async () => {
    const broken = deferredView('broken', 'Broken view');
    openLab(async () => ({ default: fakeDefinition(undefined, broken.view) }));
    visit('/y13/modern/first/intro');
    await screen.findByText('Content of Intro');

    await userEvent.click(screen.getByRole('link', { name: '0.3 Broken view' }));
    await screen.findByRole('progressbar', { name: 'Loading' });
    await act(async () => broken.fail(new Error('view chunk missing')));

    expect(await screen.findByRole('heading', { name: 'This page could not load' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
    expect(console.error).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ message: 'view chunk missing' }));
  });
});

describe('a lab that fails to download', () => {
  it('offers a reload instead of a blank page', async () => {
    openLab(() => Promise.reject(new Error('network down')));

    visit('/y13/modern/first/intro');

    expect(await screen.findByRole('heading', { name: 'This page could not load' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
  });
});

describe('a lab whose snapshot throws', () => {
  it('keeps the page working, keeps the last saved summary and reports the error to the console', async () => {
    const saved = { id: 'y13modern', total: 10, conf: 3, get: 0, not: 0, weak: [], quiz: [], quizN: 0, exams: [], ceo: null, spot: null, draw: 0, rr: 0, t: 5 };
    localStorage.setItem('site-sum-y13modern', JSON.stringify(saved));
    openLab(async () => ({
      default: fakeDefinition(() => {
        throw new Error('snapshot broke');
      }),
    }));

    visit('/y13/modern/first/intro');

    expect(await screen.findByText('Content of Intro')).toBeInTheDocument();
    // The summary is published in an effect, which can run after the text is on screen.
    await waitFor(() => expect(console.error).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ message: 'snapshot broke' })));
    expect(JSON.parse(localStorage.getItem('site-sum-y13modern') ?? 'null')).toEqual(saved);
  });
});

describe('error pages', () => {
  const emotionCss = () => Array.from(document.querySelectorAll('style')).map((style) => style.textContent).join('');

  /** Whether the element got the app theme's colours, which are CSS variables, not the plain MUI defaults. */
  const hasAppTheme = (element: HTMLElement) => {
    const emotionClass = element.className.split(' ').find((name) => name.startsWith('css-'));

    return new RegExp(`\\.${emotionClass}\\{[^}]*var\\(--mui-palette-primary-main`).test(emotionCss());
  };

  const failToDownload = () => openLab(() => Promise.reject(new Error('network down')));

  it('are shown inside the theme when a lab fails to download', async () => {
    failToDownload();
    visit('/y13/modern/first/intro');

    const reload = await screen.findByRole('button', { name: 'Reload' });

    expect(hasAppTheme(reload)).toBe(true);
  });

  it('are shown inside the theme when the loader says the page does not exist', async () => {
    visit('/y13/modern/nothing/intro');

    const home = await screen.findByRole('link', { name: 'Home' });

    expect(hasAppTheme(home)).toBe(true);
  });
});
