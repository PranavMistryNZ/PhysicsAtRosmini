import { render } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { vi } from 'vitest';
import { routes } from '../app/router';
import { encode, type ProgressData } from '../progress/codes';
import type { LabSummary } from '../progress/summary';

/** Shows the app at an address, with the real routes and layout. */
export const visit = (path: string) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);

  return router;
};

export const wavesSummary: LabSummary = {
  id: 'y13waves',
  total: 20,
  conf: 8,
  get: 6,
  not: 2,
  weak: ['Doppler effect', 'beats'],
  quiz: [['Mixed quick check', 7, 10]],
  quizN: 3,
  exams: [{ d: '2026-02-01', q: ['Q1', 'Q2'], g: ['Excellence', 'Merit'] }],
  ceo: [4, 2],
  spot: 3,
  draw: 2,
  rr: 5,
  t: Date.UTC(2026, 2, 14, 12),
};

export const mechSummary: LabSummary = { ...wavesSummary, id: 'y12mech', conf: 1, get: 1, not: 1, total: 3, weak: [], quiz: [], exams: [], ceo: null, spot: null, draw: 0, rr: 0 };

export const saveJson = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

/** A progress code the way a student's My progress page would make it. */
export const codeFor = (name: string, d: string, s: ProgressData['s'] = { y13waves: wavesSummary }) => encode({ v: 1, n: name, d, k: {}, s });

/** Replaces the browser pieces a download and a mailto link need. Returns what they were asked to do. */
export const spyOnLinks = () => {
  const followed: { href: string; download: string }[] = [];
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    followed.push({ href: this.href, download: this.download });
  });

  const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:fake');
  const revokeObjectURL = vi.fn<(url: string) => void>();
  Object.assign(URL, { createObjectURL, revokeObjectURL });

  return {
    followed,
    revokeObjectURL,
    /** The text of the last file made for a download, with the byte order mark kept. */
    lastDownload: async () => {
      const blob = createObjectURL.mock.lastCall?.[0];
      if (!blob) throw new Error('test setup: nothing was downloaded');

      return new TextDecoder('utf-8', { ignoreBOM: true }).decode(await blob.arrayBuffer());
    },
  };
};

export const forgetLinkSpies = () => {
  Reflect.deleteProperty(URL, 'createObjectURL');
  Reflect.deleteProperty(URL, 'revokeObjectURL');
};
