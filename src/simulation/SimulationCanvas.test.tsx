import { act, render } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installCanvasBrowser, setPageHidden } from '../test/browserFakes';
import { MAX_STEP_SECONDS, NARROW_WIDTH_PX, READOUT_INTERVAL_MS, SimulationCanvas, type SimulationCanvasProps } from './SimulationCanvas';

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
  it('sizes the canvas by aspect ratio instead of a fixed height when given one', () => {
    const { getByRole } = renderCanvas({ height: { aspectRatio: 2 } });
    const style = getComputedStyle(getByRole('img'));

    expect(style.aspectRatio).toBe('2 / 1');
    expect(style.height).toBe('auto');
  });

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

  it('starts its clock from the first animation frame, even when that timestamp is earlier than now', () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => frames.push(callback));
    const onAdvance = vi.fn();
    renderCanvas({ onAdvance });
    putOnScreen();

    const firstTimestamp = performance.now() - 5000;
    act(() => frames[0]?.(firstTimestamp));
    act(() => frames[1]?.(firstTimestamp + FRAME_MS));

    expect(onAdvance.mock.calls.map(([delta]) => delta)).toEqual([0, FRAME_MS / 1000]);
  });

  describe('which entry of a batch it believes', () => {
    it.each([
      ['on screen', [false, true], 1],
      ['off screen', [true, false], 0],
    ])('uses the newest entry: %s for %j', (_name, batch, drawn) => {
      const { onDraw } = renderCanvas();

      act(() => browser.setOnScreen(...batch));

      expect(onDraw).toHaveBeenCalledTimes(drawn);
    });
  });

  describe('its height', () => {
    const boundary = `${NARROW_WIDTH_PX}px`;
    const css = () => Array.from(document.querySelectorAll('style')).map((style) => style.textContent).join('');

    it('is reserved in CSS before the first draw, narrow below the boundary width and wide from it', () => {
      renderCanvas();

      expect(css()).toContain(`height:${HEIGHT.wide}px`);
      expect(css()).toMatch(new RegExp(`@container \\(width < ${boundary}\\)\\s*\\{[^}]*canvas\\s*\\{[^}]*height:\\s*${HEIGHT.narrow}px`));
    });

    it('is whatever the layout gave the canvas when it draws, so draw and layout cannot disagree', () => {
      browser.layout.canvasHeight = HEIGHT.narrow;
      browser.layout.frameWidth = NARROW_WIDTH_PX - 1;
      const { onDraw, container } = renderCanvas();

      putOnScreen();

      expect(onDraw).toHaveBeenCalledWith(expect.objectContaining({ width: NARROW_WIDTH_PX - 1, height: HEIGHT.narrow }));
      expect(container.querySelector('canvas')?.height).toBe(HEIGHT.narrow * (window.devicePixelRatio || 1));
    });

    it('is not drawn while the canvas has no layout, for example inside a hidden tab', () => {
      browser.layout.canvasHeight = 0;
      const { onDraw } = renderCanvas();

      putOnScreen();

      expect(onDraw).not.toHaveBeenCalled();
    });
  });

  it('stays drawn with fallback fonts when the fonts fail to load', async () => {
    browser.fonts.load.mockRejectedValue(new Error('font download failed'));
    const { onDraw } = renderCanvas();

    putOnScreen();
    await act(() => vi.advanceTimersByTimeAsync(10));

    expect(onDraw).toHaveBeenCalled();
  });

  describe('the last readout', () => {
    it('is sent when the simulation pauses, so the readout matches the last drawn frame', () => {
      const onReadout = vi.fn();
      const props = { label: 'Test simulation', height: HEIGHT, onDraw: () => {}, onAdvance: () => {}, onReadout };
      const { rerender } = render(<SimulationCanvas {...props} />);
      putOnScreen();
      run(READOUT_INTERVAL_MS + FRAME_MS * 3);
      const before = onReadout.mock.calls.length;

      rerender(<SimulationCanvas {...props} isPaused />);

      expect(onReadout).toHaveBeenCalledTimes(before + 1);
    });

    it('is sent when it goes off screen, once, even if the readout sets state', () => {
      const onReadout = vi.fn();
      const WithState = () => {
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
      render(<WithState />);
      putOnScreen();
      run(READOUT_INTERVAL_MS + FRAME_MS * 3);
      const before = onReadout.mock.calls.length;

      act(() => browser.setOnScreen(false));
      run(1000);

      expect(onReadout).toHaveBeenCalledTimes(before + 1);
    });

    it('is not sent on unmount', () => {
      const onReadout = vi.fn();
      const { unmount } = renderCanvas({ onAdvance: () => {}, onReadout });
      putOnScreen();
      run(FRAME_MS * 3);

      unmount();

      expect(onReadout).not.toHaveBeenCalled();
    });
  });

  describe('touch', () => {
    it('stops the page scrolling under a finger only when the canvas handles pointers', () => {
      const { container } = renderCanvas({ onPointerDown: () => {} });

      expect(container.querySelector('canvas')).toHaveStyle({ touchAction: 'none' });
    });

    it('leaves a canvas without pointer handlers scrollable', () => {
      const { container } = renderCanvas();

      expect(container.querySelector('canvas')).not.toHaveStyle({ touchAction: 'none' });
    });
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
