import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { theme } from '../../../theme/theme';
import { PlaceLinesActivity } from './PlaceLinesActivity';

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
      <PlaceLinesActivity />
    </ThemeProvider>,
  );

describe('PlaceLinesActivity', () => {
  it('lets a line be placed from the keyboard, for students who cannot drag', () => {
    renderActivity();
    const [line] = screen.getAllByRole('slider');
    if (!line) throw new Error('no movable lines');

    fireEvent.keyDown(line, { key: 'End' });

    expect(line.getAttribute('aria-valuenow')).toBe('100');
    expect(line.getAttribute('aria-valuetext')).toBe('100% along the frequency axis');
  });

  it('reports unplaced lines and the red end when checked', () => {
    renderActivity();
    expect(screen.getAllByRole('slider')).toHaveLength(3);

    fireEvent.click(screen.getByRole('button', { name: 'Check' }));

    expect(screen.getByText('0 of 3 lines in the right place.')).toBeTruthy();
    expect(screen.getAllByText(/not placed yet/)).toHaveLength(3);
    expect(screen.getByText(/the red end is the left end/)).toBeTruthy();
  });
});
