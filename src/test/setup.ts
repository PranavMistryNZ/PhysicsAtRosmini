import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { labs } from '../labs/catalog';
import { removeValue, storageKeys } from '../progress/storage';

// Every lab starts closed, so a test opens only its own fake labs and does not change when a real lab is added.
for (const lab of labs) Reflect.deleteProperty(lab, 'load');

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
