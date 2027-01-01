import { styled } from '@mui/material/styles';
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type ComponentProps } from 'react';
import { FullScreenButton } from './FullScreenButton';
import { palette } from './palette';

export type CanvasFrame = {
  /** Already scaled for device pixels. */
  readonly context: CanvasRenderingContext2D;
  /** CSS pixels. */
  readonly width: number;
  readonly height: number;
};

/**
 * Fixed CSS heights, where the narrow one is used below NARROW_WIDTH_PX of container width,
 * or a width / height ratio so the height follows the width.
 */
export type CanvasHeight = { readonly wide: number; readonly narrow: number } | { readonly aspectRatio: number };

export type SimulationCanvasProps = {
  /** Accessible name. */
  readonly label: string;
  readonly height: CanvasHeight;
  readonly onDraw: (frame: CanvasFrame) => void;
  /** Absent for static drawings, which have no animation loop. */
  readonly onAdvance?: (deltaSeconds: number) => void;
  /** Called at most 10 times a second while animating, for updating React state. */
  readonly onReadout?: () => void;
  readonly isPaused?: boolean;
} & Pick<ComponentProps<'canvas'>, 'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel' | 'onPointerLeave' | 'onContextMenu'>;

export const NARROW_WIDTH_PX = 600;
/** Corner radius of every simulation frame, also used by SVG diagrams that sit beside them. */
export const SIMULATION_RADIUS_PX = 10;
export const MAX_STEP_SECONDS = 0.05;
export const READOUT_INTERVAL_MS = 100;

const KATEX_FONTS = ['16px KaTeX_Main', 'italic 16px KaTeX_Math'];

/** The height is set in CSS so it is reserved before the first draw, and the draw reads it back from the layout. */
const Frame = styled('div', { shouldForwardProp: (prop) => prop !== 'canvasHeight' })<{ canvasHeight: CanvasHeight }>(({ canvasHeight }) => ({
  position: 'relative',
  overflow: 'hidden',
  containerType: 'inline-size',
  background: palette.background,
  border: `1px solid ${palette.frameBorder}`,
  borderRadius: SIMULATION_RADIUS_PX,
  '& canvas': {
    display: 'block',
    width: '100%',
    ...('aspectRatio' in canvasHeight
      ? { aspectRatio: canvasHeight.aspectRatio }
      : { height: canvasHeight.wide, [`@container (width < ${NARROW_WIDTH_PX}px)`]: { height: canvasHeight.narrow } }),
  },
  // Full screen: the frame takes the height the controls leave, and the canvas fills the frame (or keeps its ratio inside it).
  '*:fullscreen > &': {
    containerType: 'size',
    flex: '1 1 0',
    minHeight: '40vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    '& canvas':
      'aspectRatio' in canvasHeight
        ? { width: `min(100cqw, calc(100cqh * ${canvasHeight.aspectRatio}))`, height: 'auto' }
        : { height: '100cqh' },
  },
}));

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
    const context = canvas?.getContext('2d');
    if (!canvas) return;
    if (!context) throw new Error(`draw simulation "${label}": the 2d canvas context is unavailable`);

    const { clientWidth: width, clientHeight: canvasHeight } = canvas;
    // No layout yet, for example inside a hidden tab: the next resize draws it.
    if (!width || !canvasHeight) return;

    const pixelRatio = window.devicePixelRatio || 1;
    const pixelWidth = Math.round(width * pixelRatio);
    const pixelHeight = Math.round(canvasHeight * pixelRatio);

    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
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

    // A batch is oldest first, so the last entry is where the canvas is now.
    const observer = new IntersectionObserver((entries) => setIsOnScreen(entries.at(-1)?.isIntersecting ?? false));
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
    // A font that fails to load only leaves the fallback font in the maths, and the canvas is already drawn, so a failure is not an error here.
    void Promise.allSettled(KATEX_FONTS.map((font) => document.fonts.load(font))).then(() => {
      if (isCurrent && isOnScreen) draw();
    });

    return () => {
      isCurrent = false;
    };
  }, [isOnScreen]);

  useEffect(() => {
    if (!isRunning) return;

    let frameId = 0;
    // The clock starts at the first frame's own timestamp, which can be earlier than performance.now().
    let lastTime: number | undefined;
    let lastReadout: number | undefined;

    const step = (time: number) => {
      advance(Math.min(MAX_STEP_SECONDS, (time - (lastTime ?? time)) / 1000));
      lastTime = time;
      draw();

      lastReadout ??= time;
      if (time - lastReadout >= READOUT_INTERVAL_MS) {
        lastReadout = time;
        readout();
      }
      frameId = requestAnimationFrame(step);
    };
    frameId = requestAnimationFrame(step);

    return () => cancelAnimationFrame(frameId);
  }, [isRunning]);

  // When the loop stops, the last readout can be older than the last drawn frame. Unmount sends nothing.
  const wasRunning = useRef(false);
  useEffect(() => {
    if (wasRunning.current && !isRunning) readout();
    wasRunning.current = isRunning;
  }, [isRunning]);

  const isDraggable = Object.values(pointerHandlers).some((handler) => handler !== undefined);

  return (
    <Frame ref={frameRef} canvasHeight={height}>
      <canvas ref={canvasRef} role="img" aria-label={label} style={isDraggable ? { touchAction: 'none' } : undefined} {...pointerHandlers} />
      <FullScreenButton frameRef={frameRef} />
    </Frame>
  );
};
