import { arrow, clear, line, type Point } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import type { CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot } from './canvasKit';
import { LENS_KINDS, MIRROR_KINDS } from './imageFormation';
import { drawElement } from './OpticalBench';
import { EYE, focalLength, isMirror, objectTip, type DiagramCase, type Optic } from './rayDrawing';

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
const EYE_HALF_WIDTH = 0.9;
const EYE_HALF_HEIGHT = 0.55;

export type RayScene = CanvasFrame & {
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

/** An eye looking at the mirror: an almond outline with the pupil on the mirror side. */
const drawEye = ({ context, toX, toY }: RayScene) => {
  const [x, y] = EYE;
  context.strokeStyle = palette.ink;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(toX(x - EYE_HALF_WIDTH), toY(y));
  context.quadraticCurveTo(toX(x), toY(y + 2 * EYE_HALF_HEIGHT), toX(x + EYE_HALF_WIDTH), toY(y));
  context.quadraticCurveTo(toX(x), toY(y - 2 * EYE_HALF_HEIGHT), toX(x - EYE_HALF_WIDTH), toY(y));
  context.stroke();
  dot(context, toX(x + EYE_HALF_WIDTH / 2), toY(y), 4, palette.ink);
  drawRichText(context, 'eye', toX(x), toY(y - EYE_HALF_HEIGHT) + 16, palette.ink, 11, 'center');
};

const drawMarks = (scene: RayScene, optic: Optic) => {
  const { context, toX, toY } = scene;
  const f = focalLength(optic);
  const mark = (x: number, text: string) => {
    dot(context, toX(x), toY(0), 3.5, palette.ink);
    drawRichText(context, text, toX(x), toY(0) + 17, palette.ink, 12, 'center');
  };

  if (!Number.isFinite(f)) return;
  if (isMirror(optic)) {
    mark(-f, 'F');
    mark(-2 * f, 'C');
    return;
  }
  for (const side of [-1, 1]) {
    mark(side * f, 'F');
    mark(side * 2 * f, '2F');
  }
};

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
