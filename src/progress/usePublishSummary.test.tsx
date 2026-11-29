import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeDefinition, labMeta } from '../test/fakeLab';
import { writeValue } from './storage';
import { usePublishSummary } from './usePublishSummary';

const lab = labMeta('y13waves');
const KEY = `site-sum-${lab.id}`;
const STARTED = { total: 10, conf: 3, get: 1, not: 1 };

const savedSummary = () => {
  const raw = localStorage.getItem(KEY);

  return raw === null ? undefined : JSON.parse(raw);
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('usePublishSummary', () => {
  it('writes nothing for a lab that has not been started', () => {
    renderHook(() => usePublishSummary(lab, fakeDefinition()));

    expect(savedSummary()).toBeUndefined();
  });

  it('publishes a started lab as soon as it opens', () => {
    renderHook(() => usePublishSummary(lab, fakeDefinition(() => STARTED)));

    expect(savedSummary()).toMatchObject({ id: lab.id, conf: 3, get: 1, not: 1 });
  });

  it('does not write again, or change the time, when the summary is unchanged', () => {
    vi.setSystemTime(1000);
    const first = renderHook(() => usePublishSummary(lab, fakeDefinition(() => STARTED)));
    first.unmount();
    vi.setSystemTime(9000);

    renderHook(() => usePublishSummary(lab, fakeDefinition(() => STARTED)));

    expect(savedSummary().t).toBe(1000);
  });

  it('publishes a change to the lab keys after the delay, not before', () => {
    let snapshot: { total: number; conf: number; get: number; not: number } = { ...STARTED };
    renderHook(() => usePublishSummary(lab, fakeDefinition(() => snapshot)));

    snapshot = { ...STARTED, conf: 5 };
    writeValue('nx-scope', { a: 1 });
    vi.advanceTimersByTime(499);
    expect(savedSummary().conf).toBe(3);

    vi.advanceTimersByTime(1);
    expect(savedSummary().conf).toBe(5);
  });

  it('ignores a change to a key that belongs to another lab', () => {
    let snapshot = { ...STARTED };
    renderHook(() => usePublishSummary(lab, fakeDefinition(() => snapshot)));

    snapshot = { ...STARTED, conf: 5 };
    writeValue('mech-scope', { a: 1 });
    vi.advanceTimersByTime(1000);

    expect(savedSummary().conf).toBe(3);
  });

  it('publishes a pending change when the student leaves within the delay', () => {
    let snapshot = { ...STARTED };
    const { unmount } = renderHook(() => usePublishSummary(lab, fakeDefinition(() => snapshot)));

    snapshot = { ...STARTED, conf: 7 };
    writeValue('nx-scope', { a: 1 });
    unmount();

    expect(savedSummary().conf).toBe(7);
  });

  it('publishes a pending change when the page is hidden for good', () => {
    let snapshot = { ...STARTED };
    renderHook(() => usePublishSummary(lab, fakeDefinition(() => snapshot)));

    snapshot = { ...STARTED, conf: 8 };
    writeValue('nx-scope', { a: 1 });
    window.dispatchEvent(new Event('pagehide'));

    expect(savedSummary().conf).toBe(8);
  });
});
