import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { removeValue, storageKeys } from '../progress/storage';

// jsdom does not scroll: React Router's scroll restoration only needs the call to exist.
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  storageKeys().forEach(removeValue);
  localStorage.clear();
  sessionStorage.clear();
});
