import { palette } from './palette';
import { drawRichText } from './richText';

type Context = CanvasRenderingContext2D;

export type Point = readonly [number, number];
export type PlotArea = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
export type PlotRange = {
  readonly xMin: number;
  readonly xMax: number;
  readonly yMin: number;
  readonly yMax: number;
  /** Data units between vertical grid lines, counted from xMin. Absent to split the width into quarters. */
  readonly xStep?: number;
  /** Data units between horizontal grid lines, counted from yMin. Absent to split the height into quarters. */
  readonly yStep?: number;
};
export type PlotLabels = {
  readonly y: string;
  readonly x?: string;
  /** Formats the numbers shown at the top and bottom of the y axis. Absent for no numbers. */
  readonly formatY?: (value: number) => string;
  /** Formats the numbers shown at the two ends of the x axis, below it. Absent for no numbers. */
  readonly formatX?: (value: number) => string;
};

/** Major grid lines across each axis, ends included. */
const GRID_LINES = 5;
const PAPER_MINOR = 'rgba(140,160,210,.09)';
const PAPER_MAJOR = 'rgba(140,160,210,.24)';
/** Minor squares per major square, most first; the first that keeps minor lines this far apart is used. */
const MINOR_SPLITS = [5, 2];
const SMALLEST_MINOR_PX = 6;
const STEP_TOLERANCE = 1e-9;
/** From the bottom of the plot to the baseline of the x axis numbers, in pixels. */
const X_NUMBER_GAP = 13;
const DEFAULT_LINE_WIDTH = 1;
const AXIS_LINE_WIDTH = 1.3;
const DEFAULT_PATH_WIDTH = 2.4;
const DEFAULT_ARROW_WIDTH = 2.4;
const DEFAULT_ARROW_HEAD = 9;
const ARROW_HEAD_SPREAD = 0.42;
const SHORTEST_ARROW = 2;
const WAVY_HEAD = 9;

export const clear = (context: Context, width: number, height: number) => {
  context.fillStyle = palette.background;
  context.fillRect(0, 0, width, height);
};

export const line = (context: Context, x1: number, y1: number, x2: number, y2: number, color: string, width = DEFAULT_LINE_WIDTH, dash: number[] = []) => {
  context.strokeStyle = color;
  context.lineWidth = width;
  context.setLineDash(dash);
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.stroke();
  context.setLineDash([]);
};

/** Values from `min` to `max`, inclusive, `step` apart and counted from `min`. */
const stepsFrom = (min: number, max: number, step: number) => Array.from({ length: Math.floor((max - min) / step + STEP_TOLERANCE) + 1 }, (_, index) => min + index * step);

const minorSplit = (majorPixels: number) => MINOR_SPLITS.find((split) => majorPixels / split >= SMALLEST_MINOR_PX) ?? 1;

/** Draws graph paper (major and minor squares), axes and labels of a graph and returns the maps from data to canvas positions. */
export const plotFrame = (context: Context, area: PlotArea, range: PlotRange, labels: PlotLabels) => {
  const { x, y, width, height } = area;
  const { xMin, xMax, yMin, yMax } = range;
  const toX = (value: number) => x + ((value - xMin) / (xMax - xMin)) * width;
  const toY = (value: number) => y + ((yMax - value) / (yMax - yMin)) * height;

  const xStep = range.xStep ?? (xMax - xMin) / (GRID_LINES - 1);
  const yStep = range.yStep ?? (yMax - yMin) / (GRID_LINES - 1);
  const drawGrid = (xGap: number, yGap: number, color: string) => {
    stepsFrom(xMin, xMax, xGap).forEach((value) => line(context, toX(value), y, toX(value), y + height, color));
    stepsFrom(yMin, yMax, yGap).forEach((value) => line(context, x, toY(value), x + width, toY(value), color));
  };
  drawGrid(xStep / minorSplit(toX(xMin + xStep) - x), yStep / minorSplit(toY(yMin) - toY(yMin + yStep)), PAPER_MINOR);
  drawGrid(xStep, yStep, PAPER_MAJOR);

  const crossesZero = yMin < 0 && yMax > 0;
  const axisY = crossesZero ? toY(0) : y + height;
  line(context, x, axisY, x + width, axisY, palette.axis, AXIS_LINE_WIDTH);
  line(context, x, y, x, y + height, palette.axis, AXIS_LINE_WIDTH);

  drawRichText(context, labels.y, x + 4, y + 12, palette.ink, 12);
  if (labels.formatY) {
    drawRichText(context, labels.formatY(yMax), x - 4, y + 4, palette.muted, 10, 'right', 'middle');
    drawRichText(context, labels.formatY(yMin), x - 4, y + height, palette.muted, 10, 'right', 'middle');
  }
  if (labels.x) drawRichText(context, labels.x, x + width - 3, y + height - 5, palette.muted, 10, 'right');
  if (labels.formatX) {
    drawRichText(context, labels.formatX(xMin), x, y + height + X_NUMBER_GAP, palette.muted, 10, 'center');
    drawRichText(context, labels.formatX(xMax), x + width, y + height + X_NUMBER_GAP, palette.muted, 10, 'center');
  }

  return { toX, toY };
};

/** Squares of graph paper: major lines every `xStep` and `yStep` data units, each square split into `minorPerStep` minor squares. */
export type PaperGrid = { readonly xStep: number; readonly yStep: number; readonly minorPerStep: number };

const AXIS_HEAD = 8;

/** Whole multiples of `step` from `min` to `max`, inclusive. */
const stepsBetween = (min: number, max: number, step: number) => {
  const first = Math.ceil(min / step - STEP_TOLERANCE);
  const last = Math.floor(max / step + STEP_TOLERANCE);

  return Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => (first + index) * step);
};

/** Draws exam-style graph paper with arrowed axes through zero, and returns the maps from data to canvas positions. */
export const graphPaper = (context: Context, area: PlotArea, range: PlotRange, grid: PaperGrid) => {
  const { x, y, width, height } = area;
  const { xMin, xMax, yMin, yMax } = range;
  const toX = (value: number) => x + ((value - xMin) / (xMax - xMin)) * width;
  const toY = (value: number) => y + ((yMax - value) / (yMax - yMin)) * height;

  const drawLines = (xStep: number, yStep: number, color: string) => {
    stepsBetween(xMin, xMax, xStep).forEach((value) => line(context, toX(value), y, toX(value), y + height, color));
    stepsBetween(yMin, yMax, yStep).forEach((value) => line(context, x, toY(value), x + width, toY(value), color));
  };
  drawLines(grid.xStep / grid.minorPerStep, grid.yStep / grid.minorPerStep, PAPER_MINOR);
  drawLines(grid.xStep, grid.yStep, PAPER_MAJOR);

  const axisX = Math.min(Math.max(toX(0), x), x + width);
  const axisY = Math.min(Math.max(toY(0), y), y + height);
  arrow(context, x, axisY, x + width + AXIS_HEAD, axisY, palette.ink, AXIS_LINE_WIDTH, AXIS_HEAD);
  arrow(context, axisX, y + height, axisX, y - AXIS_HEAD, palette.ink, AXIS_LINE_WIDTH, AXIS_HEAD);

  return { toX, toY, xTicks: stepsBetween(xMin, xMax, grid.xStep), yTicks: stepsBetween(yMin, yMax, grid.yStep) };
};

/** Draws a curve through data points, mapped with the functions plotFrame returned. */
export const path = (
  context: Context,
  points: readonly Point[],
  toX: (value: number) => number,
  toY: (value: number) => number,
  color: string,
  width = DEFAULT_PATH_WIDTH,
) => {
  if (points.length < 2) return;

  context.strokeStyle = color;
  context.lineWidth = width;
  context.beginPath();
  points.forEach(([px, py], index) => (index ? context.lineTo(toX(px), toY(py)) : context.moveTo(toX(px), toY(py))));
  context.stroke();
};

export const arrow = (context: Context, x1: number, y1: number, x2: number, y2: number, color: string, width = DEFAULT_ARROW_WIDTH, head = DEFAULT_ARROW_HEAD) => {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < SHORTEST_ARROW) return;

  const headLength = Math.min(head, length * 0.6);
  const angle = Math.atan2(y2 - y1, x2 - x1);

  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = width;
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2 - headLength * 0.7 * Math.cos(angle), y2 - headLength * 0.7 * Math.sin(angle));
  context.stroke();

  context.beginPath();
  context.moveTo(x2, y2);
  context.lineTo(x2 - headLength * Math.cos(angle - ARROW_HEAD_SPREAD), y2 - headLength * Math.sin(angle - ARROW_HEAD_SPREAD));
  context.lineTo(x2 - headLength * Math.cos(angle + ARROW_HEAD_SPREAD), y2 - headLength * Math.sin(angle + ARROW_HEAD_SPREAD));
  context.closePath();
  context.fill();
};

/** A sine-shaped arrow, for light and other waves. */
export const wavy = (context: Context, x1: number, y1: number, x2: number, y2: number, color: string) => {
  const length = Math.hypot(x2 - x1, y2 - y1);

  context.save();
  context.translate(x1, y1);
  context.rotate(Math.atan2(y2 - y1, x2 - x1));
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.beginPath();
  for (let step = 0; step <= length - 8; step += 1) context.lineTo(step, Math.sin(step / 4) * 4);
  context.stroke();

  context.fillStyle = color;
  context.beginPath();
  context.moveTo(length, 0);
  context.lineTo(length - WAVY_HEAD, -5);
  context.lineTo(length - WAVY_HEAD, 5);
  context.closePath();
  context.fill();
  context.restore();
};

/** Depth of a box's far faces as a fraction of its shorter side, drawn up and to the right. */
const BOX_DEPTH = { x: 0.3, y: -0.25 };
const BOX_LIT = 'rgba(255,255,255,.25)';
const BOX_DARK = 'rgba(0,0,0,.4)';

const fillFace = (context: Context, points: readonly Point[], color: string, tint?: string) => {
  context.beginPath();
  for (const [x, y] of points) context.lineTo(x, y);
  context.closePath();
  context.fillStyle = color;
  context.fill();
  if (tint == null) return;

  context.fillStyle = tint;
  context.fill();
};

/** A solid box seen slightly from above and the right: a lit top, a shaded side and the front face centred on (cx, cy). */
export const box3d = (context: Context, cx: number, cy: number, width: number, height: number, color: string) => {
  const size = Math.min(width, height);
  const [dx, dy] = [BOX_DEPTH.x * size, BOX_DEPTH.y * size];
  const [left, right, top, bottom] = [cx - width / 2, cx + width / 2, cy - height / 2, cy + height / 2];

  fillFace(context, [[left, top], [right, top], [right + dx, top + dy], [left + dx, top + dy]], color, BOX_LIT);
  fillFace(context, [[right, top], [right + dx, top + dy], [right + dx, bottom + dy], [right, bottom]], color, BOX_DARK);
  fillFace(context, [[left, top], [right, top], [right, bottom], [left, bottom]], color);
};

/** A see-through overlay for a round shape centred on (x, y), lit from the upper left: a bright spot fading to a dark edge. */
export const roundLight = (context: Context, x: number, y: number, radius: number) => {
  const light = context.createRadialGradient(x - 0.35 * radius, y - 0.4 * radius, 0.1 * radius, x, y, radius);
  light.addColorStop(0, 'rgba(255,255,255,.6)');
  light.addColorStop(0.5, 'rgba(255,255,255,0)');
  light.addColorStop(1, 'rgba(0,0,0,.45)');

  return light;
};

/** A shaded sphere lit from the upper left. */
export const ball = (context: Context, x: number, y: number, radius: number, color: string) => {
  context.beginPath();
  context.arc(x, y, radius, 0, 2 * Math.PI);
  context.fillStyle = color;
  context.fill();
  context.fillStyle = roundLight(context, x, y, radius);
  context.fill();
};

const COIL_TURNS = 9;
const COIL_RADIUS = 8;
const COIL_POINTS_PER_TURN = 16;
/** How far the back of each turn sits along the axis, as a fraction of the radius, so the turns read as loops. */
const COIL_TILT = 0.45;
const COIL_BACK_ALPHA = 0.4;
const COIL_LEAD = 6;

/** A helical spring seen slightly from the side, between two points, with straight leads at each end. The back of each turn is faint. */
export const coil = (context: Context, from: Point, to: Point, color: string, turns = COIL_TURNS) => {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 4 * COIL_LEAD) return;

  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const body = length - 2 * COIL_LEAD;
  const steps = turns * COIL_POINTS_PER_TURN;
  const pointAt = (step: number): Point => {
    const angle = (2 * Math.PI * step) / COIL_POINTS_PER_TURN;
    const along = COIL_LEAD + (body * step) / steps + COIL_TILT * COIL_RADIUS * (Math.cos(angle) - 1);
    const side = COIL_RADIUS * Math.sin(angle);

    return [x1 + ux * along - uy * side, y1 + uy * along + ux * side];
  };
  const isFront = (step: number) => Math.cos((2 * Math.PI * (step + 0.5)) / COIL_POINTS_PER_TURN) > 0;

  context.save();
  context.strokeStyle = color;
  context.lineCap = 'round';
  for (const front of [false, true]) {
    context.globalAlpha = front ? 1 : COIL_BACK_ALPHA;
    context.lineWidth = front ? 2 : 1.5;
    context.beginPath();
    for (let step = 0; step < steps; step++) {
      if (isFront(step) !== front) continue;

      context.moveTo(...pointAt(step));
      context.lineTo(...pointAt(step + 1));
    }
    context.stroke();
  }
  context.restore();
  line(context, x1, y1, ...pointAt(0), color, 2);
  line(context, ...pointAt(steps), x2, y2, color, 2);
};

const ULTRAVIOLET_COLOR = '#9a8cc4';
const INFRARED_COLOR = '#8a5a5a';
const VISIBLE_MIN_NM = 380;
const VISIBLE_MAX_NM = 750;

const toHex = (channel: number, brightness: number) =>
  Math.round(255 * Math.pow(channel * brightness, 0.8))
    .toString(16)
    .padStart(2, '0');

/** Approximate colour of light. Outside the visible range: grey-violet for ultraviolet, dark red-grey for infrared. */
export const wavelengthColor = (nm: number) => {
  if (nm < VISIBLE_MIN_NM) return ULTRAVIOLET_COLOR;
  if (nm > VISIBLE_MAX_NM) return INFRARED_COLOR;

  let red = 0;
  let green = 0;
  let blue = 0;
  if (nm < 440) {
    red = (440 - nm) / 60;
    blue = 1;
  } else if (nm < 490) {
    green = (nm - 440) / 50;
    blue = 1;
  } else if (nm < 510) {
    green = 1;
    blue = (510 - nm) / 20;
  } else if (nm < 580) {
    red = (nm - 510) / 70;
    green = 1;
  } else if (nm < 645) {
    red = 1;
    green = (645 - nm) / 65;
  } else {
    red = 1;
  }

  let brightness = 1;
  if (nm < 420) brightness = 0.35 + (0.65 * (nm - 380)) / 40;
  else if (nm > 700) brightness = 0.35 + (0.65 * (750 - nm)) / 50;

  return `#${toHex(red, brightness)}${toHex(green, brightness)}${toHex(blue, brightness)}`;
};
