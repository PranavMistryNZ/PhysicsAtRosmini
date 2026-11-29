import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initAnalytics, trackPageView } from './analytics';

type GtagWindow = Window & { dataLayer?: unknown[] };

const dataLayer = () => (window as GtagWindow).dataLayer ?? [];

beforeEach(() => {
  vi.stubEnv('PROD', true);
});

afterEach(() => {
  vi.unstubAllEnvs();
  delete (window as GtagWindow).dataLayer;
  document.head.querySelectorAll('script').forEach((script) => script.remove());
});

describe('analytics in production', () => {
  it('pushes an arguments object for every call, the form gtag.js reads', () => {
    initAnalytics();
    trackPageView('/y13/modern');

    const tags = dataLayer().map((entry) => Object.prototype.toString.call(entry));

    expect(tags).toEqual(['[object Arguments]', '[object Arguments]', '[object Arguments]']);
  });

  it('sends the page path and title with a page_view event', () => {
    document.title = 'Modern Physics';

    trackPageView('/y13/modern');

    const [event, name, details] = Array.from(dataLayer()[0] as ArrayLike<unknown>);
    expect([event, name]).toEqual(['event', 'page_view']);
    expect(details).toMatchObject({ page_path: '/y13/modern', page_title: 'Modern Physics' });
  });
});

describe('analytics outside production', () => {
  it('sends nothing and loads no script', () => {
    vi.stubEnv('PROD', false);

    initAnalytics();
    trackPageView('/');

    expect(dataLayer()).toEqual([]);
    expect(document.head.querySelector('script')).toBeNull();
  });
});
