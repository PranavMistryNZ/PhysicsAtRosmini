import { fmt } from '../../simulation/format';
import { palette } from '../../simulation/palette';
import { drawRichText } from '../../simulation/richText';
import { niceStep } from './plotter';

type Context = CanvasRenderingContext2D;

export type GraphSpace = {
  readonly toX: (value: number) => number;
  readonly toY: (value: number) => number;
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
};

export type GraphLimits = { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number };

const MARGIN = { left: 54, right: 14, top: 40, bottom: 40 };
const TICKS_WANTED = 5;
const TICK_EPSILON = 1e-9;
const CROSS_ARM = 5;
/** drawRichText draws a text starting with a zero-width space as it is, which tick numbers need. */
export const PLAIN_TEXT = '​';

/** Grid, numbered ticks, axes and axis labels. Returns the maps from data to canvas positions. */
export const drawGraphAxes = (context: Context, width: number, height: number, limits: GraphLimits, xLabel: string, yLabel: string): GraphSpace => {
  const { x0, x1, y0, y1 } = limits;
  const { left, right, top, bottom } = { left: MARGIN.left, right: width - MARGIN.right, top: MARGIN.top, bottom: height - MARGIN.bottom };
  const toX = (value: number) => left + ((value - x0) / (x1 - x0)) * (right - left);
  const toY = (value: number) => bottom - ((value - y0) / (y1 - y0)) * (bottom - top);
  const stepX = niceStep(x1 - x0, TICKS_WANTED);
  const stepY = niceStep(y1 - y0, TICKS_WANTED);

  context.strokeStyle = palette.grid;
  context.lineWidth = 1;
  context.beginPath();
  for (let x = Math.ceil(x0 / stepX) * stepX; x <= x1 + TICK_EPSILON; x += stepX) {
    context.moveTo(toX(x), top);
    context.lineTo(toX(x), bottom);
    drawRichText(context, PLAIN_TEXT + fmt(+x.toPrecision(6), 3), toX(x), bottom + 14, palette.muted, 10, 'center');
  }
  for (let y = Math.ceil(y0 / stepY) * stepY; y <= y1 + TICK_EPSILON; y += stepY) {
    context.moveTo(left, toY(y));
    context.lineTo(right, toY(y));
    drawRichText(context, PLAIN_TEXT + fmt(+y.toPrecision(6), 3), left - 6, toY(y) + 4, palette.muted, 10, 'right');
  }
  context.stroke();

  context.strokeStyle = palette.axis;
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(toX(x0), toY(y0));
  context.lineTo(toX(x1), toY(y0));
  context.moveTo(toX(x0), toY(y0));
  context.lineTo(toX(x0), toY(y1));
  context.stroke();

  drawRichText(context, xLabel, right, height - 8, palette.ink, 11, 'right');
  drawRichText(context, yLabel, left + 6, top - 10, palette.ink, 11);

  return { toX, toY, left, right, top, bottom };
};

/** An x marker for a data point. */
export const drawCross = (context: Context, x: number, y: number, color: string) => {
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x - CROSS_ARM, y - CROSS_ARM);
  context.lineTo(x + CROSS_ARM, y + CROSS_ARM);
  context.moveTo(x + CROSS_ARM, y - CROSS_ARM);
  context.lineTo(x - CROSS_ARM, y + CROSS_ARM);
  context.stroke();
};
