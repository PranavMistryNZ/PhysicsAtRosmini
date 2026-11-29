import type { StorageManager } from '@mui/material/styles';

export const THEME_MODE_KEY = 'physics-theme';

const sessionStorageOrNothing = (storageWindow: Window | null | undefined) => {
  try {
    return storageWindow?.sessionStorage;
  } catch {
    // Blocked storage throws on access: the choice then lasts until the page closes.
    return undefined;
  }
};

/**
 * Keeps the light or dark choice for the visit only, as a plain string under THEME_MODE_KEY.
 * Every other key MUI asks to save is ignored, so nothing else is written.
 */
export const sessionThemeStorage: StorageManager = ({ key, storageWindow = window }) => {
  const isModeKey = key === THEME_MODE_KEY;

  return {
    get: (defaultValue) => (isModeKey ? (sessionStorageOrNothing(storageWindow)?.getItem(key) ?? defaultValue) : defaultValue),
    set: (value) => {
      if (!isModeKey) return;
      try {
        sessionStorageOrNothing(storageWindow)?.setItem(key, value);
      } catch {
        // A full or blocked store only loses the choice for later pages.
      }
    },
    subscribe: () => () => {},
  };
};
