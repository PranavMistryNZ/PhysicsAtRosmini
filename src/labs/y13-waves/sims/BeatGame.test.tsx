import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installCanvasBrowser } from '../../../test/browserFakes';
import { theme } from '../../../theme/theme';
import { BeatGame } from './BeatGame';

const fakeParam = () => ({ value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });

const stops = vi.fn();
const close = vi.fn(() => Promise.resolve());

class FakeAudioContext {
  currentTime = 0;
  destination = {};
  resume = () => Promise.resolve();
  close = close;
  createGain = () => ({ gain: fakeParam(), connect: vi.fn() });
  createOscillator = () => ({ frequency: fakeParam(), connect: vi.fn(), start: vi.fn(), stop: stops });
}

const renderGame = () =>
  render(
    <ThemeProvider theme={theme} defaultMode="light">
      <BeatGame />
    </ThemeProvider>,
  );

beforeEach(() => {
  installCanvasBrowser();
  vi.stubGlobal('AudioContext', FakeAudioContext);
  // MUI's colour scheme hook still subscribes through the old addListener.
  vi.stubGlobal('matchMedia', () => ({ matches: false, addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {} }));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('Beat game sound', () => {
  it('stops the oscillators and closes the audio context when it unmounts', () => {
    const { unmount } = renderGame();
    fireEvent.click(screen.getByRole('button', { name: /Listen/ }));
    stops.mockClear();

    unmount();

    expect(stops).toHaveBeenCalledTimes(2);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('says audio is unavailable when the audio context cannot be made', () => {
    vi.stubGlobal('AudioContext', undefined);
    renderGame();

    fireEvent.click(screen.getByRole('button', { name: /Listen/ }));

    expect(screen.getByText("Audio isn't available in this browser.")).toBeTruthy();
  });
});
