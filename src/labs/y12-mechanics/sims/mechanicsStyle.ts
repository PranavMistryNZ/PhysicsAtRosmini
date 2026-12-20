import { arrow, line, type PlotArea, type PlotLabels, type PlotRange } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';

type Context = CanvasRenderingContext2D;

/**
 * The exam-paper drawing style of the mechanics sims: one thin line weight in one ink colour, labels beside arrows,
 * nose-to-tail vectors with a right-angle square and an angle arc, and dimension lines with a value and unit.
 */
export const EXAM_INK = palette.ink;
export const STROKE_PX = 1.5;
export const ARROW_STROKE_PX = 2;
export const ARROW_HEAD_PX = 10;
/** Clear space between an arrow and its label. */
export const LABEL_GAP_PX = 8;
export const LABEL_TEXT_PX = 14;
export const RIGHT_ANGLE_PX = 10;
export const ANGLE_ARC_PX = 26;
const DIMENSION_TICK_PX = 5;
const DIMENSION_HEAD_PX = 7;

export const TEACHING_TOGGLE_LABEL = 'Teaching colours and extras';

/** A force or velocity arrow in exam style. */
export const examArrow = (context: Context, x1: number, y1: number, x2: number, y2: number) => arrow(context, x1, y1, x2, y2, EXAM_INK, ARROW_STROKE_PX, ARROW_HEAD_PX);

const SIDE_ALIGN_FROM = 0.3;

/** An exam-style label beside the middle of an arrow, never on it. The arrow starts at (x, y) along the unit direction (ux, uy). */
export const drawArrowLabel = (context: Context, text: string, x: number, y: number, ux: number, uy: number, length: number) => {
  const sideX = -uy;
  const sideY = ux;
  const align = sideX < -SIDE_ALIGN_FROM ? 'right' : sideX > SIDE_ALIGN_FROM ? 'left' : 'center';

  drawRichText(context, text, x + ux * (length / 2) + sideX * LABEL_GAP_PX, y + uy * (length / 2) + sideY * LABEL_GAP_PX, EXAM_INK, LABEL_TEXT_PX, align, 'middle');
};

/** The exam-style stand-in for `plotFrame`: two thin axes and their names, no grid and no numbers. Returns the same data to canvas maps. */
export const examAxes = (context: Context, area: PlotArea, range: PlotRange, labels: Pick<PlotLabels, 'x' | 'y'>) => {
  const { x, y, width, height } = area;
  const { xMin, xMax, yMin, yMax } = range;
  const toX = (value: number) => x + ((value - xMin) / (xMax - xMin)) * width;
  const toY = (value: number) => y + ((yMax - value) / (yMax - yMin)) * height;
  const axisY = yMin < 0 && yMax > 0 ? toY(0) : y + height;

  line(context, x, axisY, x + width, axisY, EXAM_INK, STROKE_PX);
  line(context, x, y, x, y + height, EXAM_INK, STROKE_PX);
  drawRichText(context, labels.y, x + 6, y + LABEL_TEXT_PX / 2, EXAM_INK, LABEL_TEXT_PX, 'left', 'middle');
  if (labels.x) drawRichText(context, labels.x, x + width - 3, axisY - LABEL_TEXT_PX, EXAM_INK, LABEL_TEXT_PX, 'right');

  return { toX, toY };
};

/** A double-headed dimension line with end ticks and its value centred above, such as "3.0 m". */
export const dimensionLine = (context: Context, fromX: number, toX: number, y: number, text: string) => {
  const midX = (fromX + toX) / 2;
  arrow(context, midX, y, fromX, y, EXAM_INK, STROKE_PX, DIMENSION_HEAD_PX);
  arrow(context, midX, y, toX, y, EXAM_INK, STROKE_PX, DIMENSION_HEAD_PX);
  line(context, fromX, y - DIMENSION_TICK_PX, fromX, y + DIMENSION_TICK_PX, EXAM_INK, STROKE_PX);
  line(context, toX, y - DIMENSION_TICK_PX, toX, y + DIMENSION_TICK_PX, EXAM_INK, STROKE_PX);
  drawRichText(context, text, midX, y - LABEL_GAP_PX, EXAM_INK, LABEL_TEXT_PX - 2, 'center');
};

/**
 * An angle arc at a vertex from one direction to another (canvas radians, y down), with its label just outside the arc.
 * Sweeps the shorter way round.
 */
export const angleArc = (context: Context, x: number, y: number, fromAngle: number, toAngle: number, text: string) => {
  const sweep = Math.atan2(Math.sin(toAngle - fromAngle), Math.cos(toAngle - fromAngle));
  const middle = fromAngle + sweep / 2;
  const labelRadius = ANGLE_ARC_PX + LABEL_GAP_PX + LABEL_TEXT_PX / 2;

  context.beginPath();
  context.arc(x, y, ANGLE_ARC_PX, fromAngle, fromAngle + sweep, sweep < 0);
  context.strokeStyle = EXAM_INK;
  context.lineWidth = STROKE_PX;
  context.stroke();
  drawRichText(context, text, x + labelRadius * Math.cos(middle), y + labelRadius * Math.sin(middle) + LABEL_TEXT_PX / 3, EXAM_INK, LABEL_TEXT_PX - 2, 'center');
};

/** The small square marking a right angle at a corner, between two unit directions along its sides. */
export const rightAngleMark = (context: Context, x: number, y: number, ux: number, uy: number, vx: number, vy: number) => {
  const a = { x: x + ux * RIGHT_ANGLE_PX, y: y + uy * RIGHT_ANGLE_PX };
  const b = { x: a.x + vx * RIGHT_ANGLE_PX, y: a.y + vy * RIGHT_ANGLE_PX };
  line(context, a.x, a.y, b.x, b.y, EXAM_INK, STROKE_PX);
  line(context, b.x, b.y, x + vx * RIGHT_ANGLE_PX, y + vy * RIGHT_ANGLE_PX, EXAM_INK, STROKE_PX);
};
