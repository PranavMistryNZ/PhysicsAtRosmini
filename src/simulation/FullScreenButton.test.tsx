import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installCanvasBrowser } from '../test/browserFakes';
import { SimulationCanvas } from './SimulationCanvas';

const setFullScreenElement = (element: Element | null) => {
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: element });
  document.dispatchEvent(new Event('fullscreenchange'));
};

const renderSimulation = () =>
  render(
    <div data-testid="sim-block">
      <SimulationCanvas label="Test simulation" height={{ wide: 300, narrow: 200 }} onDraw={() => {}} />
      <button>A control</button>
    </div>,
  );

beforeEach(() => {
  installCanvasBrowser();
  Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: true });
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: null });
  document.exitFullscreen = vi.fn(() => Promise.resolve());
  HTMLElement.prototype.requestFullscreen = vi.fn(() => Promise.resolve());
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('the full screen button', () => {
  it('shows the whole simulation block, controls included, full screen', async () => {
    renderSimulation();

    await userEvent.click(screen.getByRole('button', { name: 'Full screen' }));

    expect(vi.mocked(HTMLElement.prototype.requestFullscreen).mock.contexts).toEqual([screen.getByTestId('sim-block')]);
  });

  it('offers to exit while the block is full screen, and exits on click', async () => {
    renderSimulation();
    act(() => setFullScreenElement(screen.getByTestId('sim-block')));

    await userEvent.click(screen.getByRole('button', { name: 'Exit full screen' }));

    expect(document.exitFullscreen).toHaveBeenCalledTimes(1);
  });

  it('goes back to offering full screen when the browser leaves it, for example on Esc', () => {
    renderSimulation();
    act(() => setFullScreenElement(screen.getByTestId('sim-block')));

    act(() => setFullScreenElement(null));

    expect(screen.getByRole('button', { name: 'Full screen' })).toBeDefined();
  });

  it('is hidden where the browser cannot show an element full screen', () => {
    Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: false });

    renderSimulation();

    expect(screen.queryByRole('button', { name: /full screen/i })).toBeNull();
  });
});
