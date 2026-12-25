import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { CalculatorButton } from '../calculator/CalculatorButton';
import { sessionThemeStorage, THEME_MODE_KEY } from '../theme/sessionThemeStorage';
import { theme } from '../theme/theme';
import { trackPageView } from './analytics';

export const RootLayout = () => {
  const { pathname } = useLocation();

  useEffect(() => trackPageView(pathname), [pathname]);

  return (
    <ThemeProvider theme={theme} defaultMode="system" storageManager={sessionThemeStorage} modeStorageKey={THEME_MODE_KEY} noSsr>
      <CssBaseline enableColorScheme />
      <Outlet />
      <CalculatorButton />
      <ScrollRestoration />
    </ThemeProvider>
  );
};
