import { styled } from '@mui/material/styles';
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type ComponentProps } from 'react';
import { palette } from './palette';

export type CanvasFrame = {
  /** Already scaled for device pixels. */
  readonly context: CanvasRenderingContext2D;
  /** CSS pixels. */
  readonly width: number;
  readonly height: number;
};

export type SimulationCanvasProps = {
  /** Accessible name. */
  readonly label: string;
  /** The narrow height is used below NARROW_WIDTH_PX of container width. */
  readonly height: { readonly wide: number; readonly narrow: number };
  readonly onDraw: (frame: CanvasFrame) => void;
  /** Absent for static drawings, which have no animation loop. */
  readonly onAdvance?: (deltaSeconds: number) => void;
  /** Called at most 10 times a second while animating, for updating React state. */
  readonly onReadout?: () => void;
  readonly isPaused?: boolean;
} & Pick<ComponentProps<'canvas'>, 'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel'>;

export const NARROW_WIDTH_PX = 600;
export const MAX_STEP_SECONDS = 0.05;
export const READOUT_INTERVAL_MS = 100;

const FALLBACK_WIDTH_PX = 600;
const KATEX_FONTS = ['16px KaTeX_Main', 'italic 16px KaTeX_Math'];

const Frame = styled('div')({
  position: 'relative',
  overflow: 'hidden',
  background: palette.background,
  border: `1px solid ${palette.frameBorder}`,
  borderRadius: 3,
  '& canvas': { display: 'block', width: '100%' },
});

const subscribeToPageVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange);

  return () => document.removeEventListener('visibilitychange', onChange);
};

const isPageHidden = () => document.hidden;

export const SimulationCanvas = ({ label, height, onDraw, onAdvance, onReadout, isPaused = false, ...pointerHandlers }: SimulationCanvasProps) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isOnScreen, setIsOnScreen] = useState(false);
  const isHidden = useSyncExternalStore(subscribeToPageVisibility, isPageHidden);
  const isAnimated = onAdvance !== undefined;
  const isRunning = isAnimated && isOnScreen && !isHidden && !isPaused;

  const draw = useEffectEvent(() => {
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !frame) return;
    if (!context) throw new Error(`draw simulation "${label}": the 2d canvas context is unavailable`);

    const width = frame.clientWidth || FALLBACK_WIDTH_PX;
    const canvasHeight = width < NARROW_WIDTH_PX ? height.narrow : height.wide;
    const pixelRatio = window.devicePixelRatio || 1;
    const pixelWidth = Math.round(width * pixelRatio);
    const pixelHeight = Math.round(canvasHeight * pixelRatio);

    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      canvas.style.height = `${canvasHeight}px`;
    }
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    onDraw({ context, width, height: canvasHeight });
  });
  const advance = useEffectEvent((deltaSeconds: number) => onAdvance?.(deltaSeconds));
  const readout = useEffectEvent(() => onReadout?.());

  // Nothing is drawn or scheduled until the canvas is on screen.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry?.isIntersecting ?? false));
    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

  // A React render redraws but never calls onReadout, so a readout that sets state cannot loop.
  useEffect(() => {
    if (isOnScreen) draw();
  });

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const observer = new ResizeObserver(() => isOnScreen && draw());
    observer.observe(frame);

    return () => observer.disconnect();
  }, [isOnScreen]);

  useEffect(() => {
    const controller = new AbortController();
    const watchPixelRatio = () => {
      const query = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      query.addEventListener(
        'change',
        () => {
          if (isOnScreen) draw();
          watchPixelRatio();
        },
        { once: true, signal: controller.signal },
      );
    };
    watchPixelRatio();

    return () => controller.abort();
  }, [isOnScreen]);

  useEffect(() => {
    let isCurrent = true;
    void Promise.all(KATEX_FONTS.map((font) => document.fonts.load(font))).then(() => {
      if (isCurrent && isOnScreen) draw();
    });

    return () => {
      isCurrent = false;
    };
  }, [isOnScreen]);

  useEffect(() => {
    if (!isRunning) return;

    let frameId = 0;
    let lastTime = performance.now();
    let lastReadout = lastTime;

    const step = (time: number) => {
      advance(Math.min(MAX_STEP_SECONDS, (time - lastTime) / 1000));
      lastTime = time;
      draw();

      if (time - lastReadout >= READOUT_INTERVAL_MS) {
        lastReadout = time;
        readout();
      }
      frameId = requestAnimationFrame(step);
    };
    frameId = requestAnimationFrame(step);

    return () => cancelAnimationFrame(frameId);
  }, [isRunning]);

  return (
    <Frame ref={frameRef}>
      <canvas ref={canvasRef} role="img" aria-label={label} {...pointerHandlers} />
    </Frame>
  );
};
