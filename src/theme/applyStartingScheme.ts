import { sessionThemeStorage, THEME_MODE_KEY } from './sessionThemeStorage';

/**
 * Call before the first render. MUI sets this class in an effect, which runs after some inputs have
 * measured themselves, so a dark page would start out light and fade.
 */
export const applyStartingScheme = () => {
  const mode: unknown = sessionThemeStorage({ key: THEME_MODE_KEY }).get('system');
  const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = mode === 'dark' || (mode !== 'light' && isSystemDark);

  document.documentElement.classList.add(isDark ? 'dark' : 'light');
};
