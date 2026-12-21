import { arrow, clear, line, type Point } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText, drawRichTextOnBackdrop } from '../../../simulation/richText';
import type { CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot } from './canvasKit';
import { LENS_KINDS, MIRROR_KINDS } from './imageFormation';
import { EYE_SKETCH } from './eyeSketch';
import { drawElement } from './OpticalBench';
import { EYE, focalLength, marks, objectTip, type DiagramCase, type Optic } from './rayDrawing';
import type { Aim } from './rayGuide';

/** Grid squares to show either side of the mirror or lens, and above and below the axis. */
const X_RANGES: Readonly<Record<Optic, readonly [number, number]>> = {
  plane: [-10, 8],
  concave: [-14, 6],
  convex: [-14, 6],
  converging: [-14, 14],
  diverging: [-14, 14],
};
const Y_REACH = 5.5;
const PLANE_HATCH_PX = 8;
/** Grid squares across the eye drawing. */
const EYE_SIZE = 2.2;
/** The eye looks up towards the middle of the mirror, where the rays it sees arrive from: radians, negative upwards on the canvas. */
const EYE_GAZE = (-12 * Math.PI) / 180;
const EYE_LABEL_PX = 13;
export type RayScene = CanvasFrame & {
  /** Canvas pixels per grid square. */
  readonly scale: number;
  readonly toX: (x: number) => number;
  readonly toY: (y: number) => number;
  readonly toCanvas: (point: Point) => Point;
  readonly toWorld: (point: Point) => Point;
  /** Where a line from `from` through `to` leaves the drawing, so rays reach the edge. */
  readonly farEnd: (from: Point, to: Point) => Point;
};

const drawPlaneMirror = ({ context, height }: CanvasFrame, x: number) => {
  line(context, x, 0, x, height, palette.ink, 3);
  context.strokeStyle = palette.muted;
  context.lineWidth = 1;
  context.beginPath();
  for (let y = 0; y < height; y += PLANE_HATCH_PX) {
    context.moveTo(x + 2, y);
    context.lineTo(x + PLANE_HATCH_PX, y + PLANE_HATCH_PX);
  }
  context.stroke();
};

/** The traced eye sketch, turned to look along EYE_GAZE. */
const drawEye = ({ context, toCanvas, scale }: RayScene) => {
  const [x, y] = toCanvas(EYE);
  const { path, centre, size, gaze } = EYE_SKETCH;
  const sketchScale = (EYE_SIZE * scale) / size;

  context.save();
  context.translate(x, y);
  context.rotate(EYE_GAZE - gaze);
  context.scale(sketchScale, sketchScale);
  context.translate(-centre[0], -centre[1]);
  context.fillStyle = palette.ink;
  // Built per draw: jsdom has no Path2D, so a module-level one would break any test that imports this file.
  context.fill(new Path2D(path));
  context.restore();

  drawRichTextOnBackdrop(context, 'eye', x, y + (EYE_SIZE * scale) / 2 + 16, palette.ink, EYE_LABEL_PX, palette.background, 'center');
};

const RULER_HALF_WIDTH_PX = 13;
const TICK_PX = 6;
const LOCK_RING_PX = 9;

/**
 * A see-through ruler along the whole line of `aim`, with a tick every grid square from where it pivots and a dashed
 * centre line. A ring and a label show what it locked onto.
 */
export const drawRuler = ({ context, toCanvas, farEnd, scale, width, height }: RayScene, { from, to, lock }: Aim) => {
  const [startX, startY] = toCanvas(farEnd(to, from));
  const [endX, endY] = toCanvas(farEnd(from, to));
  const span = Math.hypot(endX - startX, endY - startY);
  const [alongX, alongY] = [(endX - startX) / span, (endY - startY) / span];
  const [acrossX, acrossY] = [-alongY * RULER_HALF_WIDTH_PX, alongX * RULER_HALF_WIDTH_PX];

  context.globalAlpha = 0.16;
  context.fillStyle = palette.yellow;
  context.beginPath();
  context.moveTo(startX + acrossX, startY + acrossY);
  context.lineTo(endX + acrossX, endY + acrossY);
  context.lineTo(endX - acrossX, endY - acrossY);
  context.lineTo(startX - acrossX, startY - acrossY);
  context.fill();
  context.globalAlpha = 1;

  const [pivotX, pivotY] = toCanvas(from);
  const [edgeX, edgeY] = [pivotX + acrossX, pivotY + acrossY];
  const tickCount = Math.ceil((width + height) / scale);
  for (let step = -tickCount; step <= tickCount; step++) {
    const [tickX, tickY] = [edgeX + alongX * step * scale, edgeY + alongY * step * scale];
    const tickLength = step % 5 === 0 ? TICK_PX * 1.8 : TICK_PX;
    line(context, tickX, tickY, tickX - (acrossX / RULER_HALF_WIDTH_PX) * tickLength, tickY - (acrossY / RULER_HALF_WIDTH_PX) * tickLength, palette.yellow, 1);
  }
  line(context, startX, startY, endX, endY, palette.yellow, 1, [6, 6]);
  if (lock === undefined) return;

  if (lock.kind === 'point') {
    const [lockX, lockY] = toCanvas(lock.point);
    context.strokeStyle = palette.yellow;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(lockX, lockY, LOCK_RING_PX, 0, 2 * Math.PI);
    context.stroke();
    drawRichText(context, `through ${lock.label}`, lockX, lockY - LOCK_RING_PX - 6, palette.yellow, 12, 'center');
    return;
  }
  // Halfway along, on the side of the ruler away from the axis, so it clears the marked points.
  const [middleX, middleY] = toCanvas([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]);
  const isAboveAxis = middleY < toCanvas([0, 0])[1];
  const away = (acrossY < 0) === isAboveAxis ? 1.8 : -1.8;
  drawRichText(context, lock.label, middleX + acrossX * away, middleY + acrossY * away, palette.yellow, 12, 'center');
};

const drawMarks = ({ context, toX, toY }: RayScene, optic: Optic) =>
  marks(optic).forEach(({ x, label }) => {
    dot(context, toX(x), toY(0), 3.5, palette.ink);
    drawRichText(context, label, toX(x), toY(0) + 17, palette.ink, 12, 'center');
  });

/** Draws the grid, axis, mirror or lens, its marked points and the object, and returns the mapping between squares and canvas pixels. */
export const drawRayScene = (frame: CanvasFrame, diagram: DiagramCase): RayScene => {
  const { context, width, height } = frame;
  const { optic } = diagram;
  const [xMin, xMax] = X_RANGES[optic];
  const scale = Math.min(width / (xMax - xMin), height / (2 * Y_REACH));
  const left = (width - (xMax - xMin) * scale) / 2;
  const centreY = height / 2;
  const toX = (x: number) => left + (x - xMin) * scale;
  const toY = (y: number) => centreY - y * scale;
  const reach = (width + height) / scale;
  const scene: RayScene = {
    ...frame,
    scale,
    toX,
    toY,
    toCanvas: ([x, y]) => [toX(x), toY(y)],
    toWorld: ([x, y]) => [(x - left) / scale + xMin, (centreY - y) / scale],
    farEnd: (from, to) => {
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);

      return [from[0] + ((to[0] - from[0]) / length) * reach, from[1] + ((to[1] - from[1]) / length) * reach];
    },
  };

  clear(context, width, height);
  const firstColumn = Math.ceil(-left / scale + xMin);
  for (let x = firstColumn; toX(x) <= width; x++) line(context, Math.round(toX(x)) + 0.5, 0, Math.round(toX(x)) + 0.5, height, palette.grid, 1);
  for (let y = 0; toY(y) >= 0; y++) {
    line(context, 0, Math.round(toY(y)) + 0.5, width, Math.round(toY(y)) + 0.5, palette.grid, 1);
    line(context, 0, Math.round(toY(-y)) + 0.5, width, Math.round(toY(-y)) + 0.5, palette.grid, 1);
  }
  line(context, 0, centreY, width, centreY, palette.axis, 1.2);

  const kind = [...MIRROR_KINDS, ...LENS_KINDS].find(({ id }) => id === optic);
  if (kind) drawElement(context, kind, focalLength(optic), toX(0), centreY, height);
  else drawPlaneMirror(frame, toX(0));
  drawMarks(scene, optic);

  const [tipX, tipY] = objectTip(diagram);
  arrow(context, toX(tipX), centreY, toX(tipX), toY(tipY), palette.orange, 3, 9);
  drawRichText(context, 'object', toX(tipX), centreY + 30, palette.orange, 11, 'center');
  if (optic === 'plane') drawEye(scene);

  return scene;
};
