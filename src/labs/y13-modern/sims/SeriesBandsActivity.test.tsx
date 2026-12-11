import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { theme } from '../../../theme/theme';
import { SeriesBandsActivity } from './SeriesBandsActivity';

beforeEach(() => {
  // MUI's colour scheme hook still subscribes through the old addListener.
  vi.stubGlobal('matchMedia', () => ({ matches: false, addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {} }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const renderActivity = () =>
  render(
    <ThemeProvider theme={theme} defaultMode="light">
      <SeriesBandsActivity />
    </ThemeProvider>,
  );

describe('SeriesBandsActivity', () => {
  it('marks Lyman correct at the high-frequency end and Paschen wrong there, placed from the keyboard', () => {
    renderActivity();

    fireEvent.keyDown(screen.getByRole('slider', { name: 'Lyman series' }), { key: 'End' });
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Paschen series' }), { key: 'End' });
    fireEvent.click(screen.getByRole('button', { name: 'Check' }));

    expect(screen.getByText('1 of 3 series in the right place.')).toBeTruthy();
    expect(screen.getByText('Lyman: in the right place.')).toBeTruthy();
    expect(screen.getByText('Paschen: too far right (too high a frequency).')).toBeTruthy();
    expect(screen.getByText('Balmer: not placed yet.')).toBeTruthy();
  });
});
