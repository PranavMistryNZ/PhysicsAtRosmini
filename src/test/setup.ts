import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { removeValue, storageKeys } from '../progress/storage';

// The first test to open a lab waits for its lazy chunk to be transformed, which can pass the one second default when files run in parallel.
configure({ asyncUtilTimeout: 5000 });

// jsdom does not scroll: React Router's scroll restoration only needs the call to exist.
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  storageKeys().forEach(removeValue);
  localStorage.clear();
  sessionStorage.clear();
});
