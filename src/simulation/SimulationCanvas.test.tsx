import { act, render } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installCanvasBrowser, setPageHidden } from '../test/browserFakes';
import { MAX_STEP_SECONDS, READOUT_INTERVAL_MS, SimulationCanvas, type SimulationCanvasProps } from './SimulationCanvas';

const HEIGHT = { wide: 300, narrow: 200 };
const FRAME_MS = 16;

let browser: ReturnType<typeof installCanvasBrowser>;

beforeEach(() => {
  vi.useFakeTimers();
  browser = installCanvasBrowser();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const renderCanvas = (props: Partial<SimulationCanvasProps> = {}) => {
  const onDraw = vi.fn();
  const view = render(<SimulationCanvas label="Test simulation" height={HEIGHT} onDraw={onDraw} {...props} />);

  return { onDraw, ...view };
};

const putOnScreen = () => act(() => browser.setOnScreen(true));
const run = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('SimulationCanvas', () => {
  it('draws and advances nothing while it is off screen', () => {
    const onAdvance = vi.fn();
    const { onDraw } = renderCanvas({ onAdvance });

    run(500);

    expect(onDraw).not.toHaveBeenCalled();
    expect(onAdvance).not.toHaveBeenCalled();
  });

  it('draws once and then animates when it comes on screen', () => {
    const onAdvance = vi.fn();
    const { onDraw } = renderCanvas({ onAdvance });

    putOnScreen();
    expect(onDraw).toHaveBeenCalledTimes(1);

    run(FRAME_MS * 5);
    expect(onAdvance.mock.calls.length).toBeGreaterThanOrEqual(4);
  });

  it('never advances by more than the step cap, even after a long pause between frames', () => {
    const onAdvance = vi.fn();
    renderCanvas({ onAdvance });
    putOnScreen();

    vi.setSystemTime(Date.now() + 5000);
    run(500);

    for (const [delta] of onAdvance.mock.calls) expect(delta).toBeLessThanOrEqual(MAX_STEP_SECONDS);
  });

  it('stops while the page is hidden and resumes without a time jump', () => {
    const onAdvance = vi.fn();
    renderCanvas({ onAdvance });
    putOnScreen();
    run(100);

    act(() => setPageHidden(true));
    onAdvance.mockClear();
    run(10_000);
    expect(onAdvance).not.toHaveBeenCalled();

    act(() => setPageHidden(false));
    run(FRAME_MS * 2);

    expect(onAdvance).toHaveBeenCalled();
    expect(onAdvance.mock.calls[0]?.[0]).toBeLessThanOrEqual(MAX_STEP_SECONDS);
  });

  it('stops advancing while paused but still draws when it re-renders', () => {
    const onAdvance = vi.fn();
    const { onDraw, rerender } = renderCanvas({ onAdvance, isPaused: true });
    putOnScreen();
    run(500);
    expect(onAdvance).not.toHaveBeenCalled();

    onDraw.mockClear();
    rerender(<SimulationCanvas label="Test simulation" height={HEIGHT} onDraw={onDraw} onAdvance={onAdvance} isPaused />);

    expect(onDraw).toHaveBeenCalled();
  });

  it('keeps no animation loop for a static drawing', () => {
    const requestFrame = vi.spyOn(window, 'requestAnimationFrame');
    const { onDraw } = renderCanvas();

    putOnScreen();
    run(500);

    expect(onDraw).toHaveBeenCalledTimes(1);
    expect(requestFrame).not.toHaveBeenCalled();
  });

  it('keeps the same loop running when onDraw changes', () => {
    const cancelFrame = vi.spyOn(window, 'cancelAnimationFrame');
    const onAdvance = vi.fn();
    const { rerender } = renderCanvas({ onAdvance });
    putOnScreen();
    run(100);

    const newDraw = vi.fn();
    rerender(<SimulationCanvas label="Test simulation" height={HEIGHT} onDraw={newDraw} onAdvance={onAdvance} />);
    run(100);

    expect(cancelFrame).not.toHaveBeenCalled();
    expect(newDraw).toHaveBeenCalled();
  });

  it('calls onReadout no more often than the readout interval', () => {
    const onReadout = vi.fn();
    renderCanvas({ onAdvance: vi.fn(), onReadout });
    putOnScreen();

    run(1000);

    expect(onReadout).toHaveBeenCalled();
    expect(onReadout.mock.calls.length).toBeLessThanOrEqual(1000 / READOUT_INTERVAL_MS);
  });

  it('does not loop when onReadout sets React state', () => {
    const onReadout = vi.fn();
    const WithReadoutState = () => {
      const [, setCount] = useState(0);

      return (
        <SimulationCanvas
          label="Test simulation"
          height={HEIGHT}
          onDraw={() => {}}
          onAdvance={() => {}}
          onReadout={() => {
            onReadout();
            setCount((count) => count + 1);
          }}
        />
      );
    };
    render(<WithReadoutState />);
    putOnScreen();

    run(1000);

    expect(onReadout.mock.calls.length).toBeLessThanOrEqual(1000 / READOUT_INTERVAL_MS);
  });

  it('stops everything and releases its observers on unmount', () => {
    const onAdvance = vi.fn();
    const { unmount } = renderCanvas({ onAdvance });
    putOnScreen();
    run(100);

    unmount();
    onAdvance.mockClear();
    run(500);

    expect(onAdvance).not.toHaveBeenCalled();
    expect(browser.intersectionObservers.every((observer) => observer.isDisconnected)).toBe(true);
    expect(browser.resizeObservers.every((observer) => observer.isDisconnected)).toBe(true);
  });
});
