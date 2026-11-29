import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { removeValue, storageKeys } from '../progress/storage';

// The first visit to a page loads its lazy chunk, which is slow while many test files run at once.
configure({ asyncUtilTimeout: 4000 });

// jsdom does not scroll: React Router's scroll restoration only needs the call to exist.
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  storageKeys().forEach(removeValue);
  localStorage.clear();
  sessionStorage.clear();
});
