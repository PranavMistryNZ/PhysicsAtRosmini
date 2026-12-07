import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installCanvasBrowser } from '../../../test/browserFakes';
import { theme } from '../../../theme/theme';
import { InterferenceViews } from './InterferenceViews';

const POINT_SLIDER = { name: /Position of P/ };
const SLIT_SLIDER = { name: /Slit spacing/ };

beforeEach(() => {
  installCanvasBrowser();
  // MUI's colour scheme hook still subscribes through the old addListener.
  vi.stubGlobal('matchMedia', () => ({ matches: false, addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {} }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Interference view switch', () => {
  it('shows the path-difference diagram first and swaps it for the wave view', () => {
    render(
      <ThemeProvider theme={theme} defaultMode="light">
        <InterferenceViews />
      </ThemeProvider>,
    );
    expect(screen.getByRole('slider', POINT_SLIDER)).toBeTruthy();
    expect(screen.queryByRole('slider', SLIT_SLIDER)).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: 'Wave view' }));

    expect(screen.getByRole('slider', SLIT_SLIDER)).toBeTruthy();
    expect(screen.queryByRole('slider', POINT_SLIDER)).toBeNull();
  });

  it('opens the Feynman view with its photon controls', () => {
    render(
      <ThemeProvider theme={theme} defaultMode="light">
        <InterferenceViews />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Feynman view' }));

    expect(screen.getByRole('button', { name: 'Fire photons' })).toBeTruthy();
    expect(screen.queryByRole('slider', SLIT_SLIDER)).toBeNull();
  });
});
