import { arrow, line, type Point } from '../../simulation/drawing';
import { palette } from '../../simulation/palette';
import { drawRichText, drawRichTextOnBackdrop } from '../../simulation/richText';
import { NARROW_WIDTH_PX } from '../../simulation/SimulationCanvas';
import {
  CELL_LONG_PLATE_PX,
  CELL_PLATE_OFFSET_PX,
  CELL_PLATE_THICKNESS_PX,
  CELL_SHORT_PLATE_PX,
  JUNCTION_RADIUS_PX,
  LABEL_GAP_PX,
  LABEL_TEXT_PX,
  METER_FONT,
  METER_RADIUS_PX,
  RESISTOR_LENGTH_PX,
  STROKE_PX,
  TEACHING_AMMETER_COLOR,
  TEACHING_ARROW_COLOR,
  TEACHING_MINUS_COLOR,
  TEACHING_PLUS_COLOR,
  TEACHING_VOLTMETER_COLOR,
  VOLTMETER_DROP_PX,
  resistorThicknessPx,
  terminalOffsetPx,
} from './circuitStyle';

type Context = CanvasRenderingContext2D;

const SLOT_RADIUS = 6;
const READING_GAP_PX = 14;
const SLOT_LABEL_GAP_PX = 30;
const NARROW_RESISTOR_LENGTH_PX = 36;
const ARROW_WIDTH = 2;
const ARROW_HEAD_PX = 8;
const ARROW_TEXT_PX = 12;
/** How far a voltage arrow sits beside the part, clear of its name. */
export const ARROW_DISTANCE_PX = 44;
/** The sign marks of a cell sit this far left of its wire. */
const SIGN_OFFSET_PX = 26;
const SIGN_RISE_PX = 18;

export const ammeterColor = (isTeaching: boolean) => (isTeaching ? TEACHING_AMMETER_COLOR : palette.ink);
export const voltmeterColor = (isTeaching: boolean) => (isTeaching ? TEACHING_VOLTMETER_COLOR : palette.ink);

export const strokeWire = (context: Context, points: readonly Point[]) => {
  context.strokeStyle = palette.ink;
  context.lineWidth = STROKE_PX;
  context.lineJoin = 'miter';
  context.lineCap = 'butt';
  context.beginPath();
  points.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.stroke();
};

/** A dot where a wire splits. */
export const junction = (context: Context, x: number, y: number, color: string = palette.ink) => {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, JUNCTION_RADIUS_PX, 0, Math.PI * 2);
  context.fill();
};

/**
 * The supply as one cell on a vertical wire at x: the long plate on top is +.
 * Its value is written to the left (an empty label leaves the space to a voltage arrow); the + and - marks are a teaching extra.
 */
export const drawSupply = (context: Context, x: number, top: number, bottom: number, isTeaching: boolean, label: string) => {
  const centerY = (top + bottom) / 2;
  const longY = centerY - CELL_PLATE_OFFSET_PX;
  const shortY = centerY + CELL_PLATE_OFFSET_PX;

  strokeWire(context, [[x, top], [x, longY]]);
  strokeWire(context, [[x, shortY], [x, bottom]]);
  line(context, x - CELL_LONG_PLATE_PX / 2, longY, x + CELL_LONG_PLATE_PX / 2, longY, palette.ink, CELL_PLATE_THICKNESS_PX);
  line(context, x - CELL_SHORT_PLATE_PX / 2, shortY, x + CELL_SHORT_PLATE_PX / 2, shortY, palette.ink, CELL_PLATE_THICKNESS_PX);
  if (label) drawRichText(context, label, x - SIGN_OFFSET_PX, centerY, palette.ink, LABEL_TEXT_PX, 'right', 'middle');
  if (!isTeaching) return;

  drawRichText(context, '+', x - SIGN_OFFSET_PX, centerY - SIGN_RISE_PX, TEACHING_PLUS_COLOR, 14, 'center', 'middle');
  drawRichText(context, '−', x - SIGN_OFFSET_PX, centerY + SIGN_RISE_PX, TEACHING_MINUS_COLOR, 14, 'center', 'middle');
};

/** The length of a horizontal resistor on a canvas of this width: short enough on a narrow one that neighbours' loops stay apart. */
export const resistorLengthPx = (width: number) => (width < NARROW_WIDTH_PX ? NARROW_RESISTOR_LENGTH_PX : RESISTOR_LENGTH_PX);

/** An empty rectangle centred on (x, y) that hides the wire behind it. */
export const drawResistor = (context: Context, x: number, y: number, length: number, isVertical: boolean) => {
  const thickness = resistorThicknessPx(length);
  const width = isVertical ? thickness : length;
  const height = isVertical ? length : thickness;

  context.fillStyle = palette.background;
  context.fillRect(x - width / 2, y - height / 2, width, height);
  context.strokeStyle = palette.ink;
  context.lineWidth = STROKE_PX;
  context.lineJoin = 'miter';
  context.strokeRect(x - width / 2, y - height / 2, width, height);
};

/**
 * A resistor's name above a horizontal one, left of a vertical one.
 * The teaching arrow's label sits at the middle of a vertical resistor, so the name moves up.
 */
export const labelResistor = (context: Context, text: string, x: number, y: number, length: number, isVertical: boolean, isTeaching: boolean) => {
  const halfThickness = resistorThicknessPx(length) / 2;

  if (!isVertical) {
    drawRichText(context, text, x, y - halfThickness - LABEL_GAP_PX, palette.ink, LABEL_TEXT_PX, 'center');
    return;
  }

  const raise = isTeaching ? 2 * LABEL_TEXT_PX : 0;
  drawRichText(context, text, x - halfThickness - LABEL_GAP_PX, y - raise, palette.ink, LABEL_TEXT_PX, 'right', 'middle');
};

/** A lamp: a circle crossed by an X, centred on (x, y). */
export const drawLamp = (context: Context, x: number, y: number) => {
  const cross = METER_RADIUS_PX * Math.SQRT1_2;

  context.fillStyle = palette.background;
  context.strokeStyle = palette.ink;
  context.lineWidth = STROKE_PX;
  context.beginPath();
  context.arc(x, y, METER_RADIUS_PX, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.beginPath();
  context.moveTo(x - cross, y - cross);
  context.lineTo(x + cross, y + cross);
  context.moveTo(x + cross, y - cross);
  context.lineTo(x - cross, y + cross);
  context.stroke();
};

/** An ammeter or voltmeter: a circle holding an upright capital letter. The background fill lets it sit in a wire. */
export const drawMeter = (context: Context, x: number, y: number, letter: string, color: string) => {
  context.fillStyle = palette.background;
  context.strokeStyle = color;
  context.lineWidth = STROKE_PX;
  context.beginPath();
  context.arc(x, y, METER_RADIUS_PX, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.fillStyle = color;
  context.font = METER_FONT;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(letter, x, y + 1);
};

/** The two wire points a part from `start` to `end` is connected across: beyond each end, in the same order. */
export const terminalsAround = (start: number, end: number) => {
  const offset = terminalOffsetPx(Math.abs(end - start));
  const direction = Math.sign(end - start);

  return [start - direction * offset, end + direction * offset] as const;
};

/** The two ends of the cell on its vertical wire from top to bottom, as a part a meter or arrow connects across. */
export const supplySpan = (top: number, bottom: number) => {
  const centerY = (top + bottom) / 2;

  return [centerY - RESISTOR_LENGTH_PX / 2, centerY + RESISTOR_LENGTH_PX / 2] as const;
};

/** Where a voltage arrow runs: from its tail at the low terminal to its head at the high one, both shifted along `side` (a step such as [0, -1]). */
export const voltageArrowEnds = (low: Point, high: Point, side: Point, distance: number) => {
  const [sideX, sideY] = side;
  const shift = ([x, y]: Point): Point => [x + sideX * distance, y + sideY * distance];

  return { tail: shift(low), tip: shift(high) };
};

/** A teaching voltage arrow floating beside a part, spanning its low terminal to its high one, with the label in the middle. No leads: it must not look like a second meter. */
export const voltageArrowAcross = (context: Context, low: Point, high: Point, side: Point, label: string, distance = ARROW_DISTANCE_PX) => {
  const { tail, tip } = voltageArrowEnds(low, high, side, distance);
  const [tailX, tailY] = tail;
  const [tipX, tipY] = tip;

  arrow(context, tailX, tailY, tipX, tipY, TEACHING_ARROW_COLOR, ARROW_WIDTH, ARROW_HEAD_PX);
  drawRichTextOnBackdrop(context, label, (tailX + tipX) / 2, (tailY + tipY) / 2 + ARROW_TEXT_PX * 0.35, TEACHING_ARROW_COLOR, ARROW_TEXT_PX, palette.background, 'center');
};

/**
 * A meter on a loop across a horizontal part from left to right, joined on the wire at y, `drop` below it (above for a negative drop).
 * `outer` moves the joins further out, so a second loop can enclose the first.
 */
export const meterLoopH = (context: Context, left: number, right: number, y: number, drop: number, letter: string, color: string, reading: string, outer = 0) => {
  const [leftJoin, rightJoin] = terminalsAround(left, right);
  const centerX = (left + right) / 2;
  const meterY = y + drop;
  const joins = [[leftJoin - outer, centerX - METER_RADIUS_PX], [rightJoin + outer, centerX + METER_RADIUS_PX]] as const;

  for (const [join, inner] of joins) {
    line(context, join, y, join, meterY, color, STROKE_PX);
    line(context, join, meterY, inner, meterY, color, STROKE_PX);
    junction(context, join, y, color);
  }
  drawMeter(context, centerX, meterY, letter, color);
  drawRichText(context, reading, centerX, meterY + Math.sign(drop) * (METER_RADIUS_PX + READING_GAP_PX), color, LABEL_TEXT_PX, 'center', 'middle');
};

/** A meter on a loop across a vertical part from top to bottom at x, hung `drop` to the right. */
export const meterLoopV = (context: Context, x: number, top: number, bottom: number, drop: number, letter: string, color: string, reading: string) => {
  const [topJoin, bottomJoin] = terminalsAround(top, bottom);
  const centerY = (top + bottom) / 2;
  const meterX = x + drop;

  for (const [join, inner] of [[topJoin, centerY - METER_RADIUS_PX], [bottomJoin, centerY + METER_RADIUS_PX]] as const) {
    line(context, x, join, meterX, join, color, STROKE_PX);
    line(context, meterX, join, meterX, inner, color, STROKE_PX);
    junction(context, x, join, color);
  }
  drawMeter(context, meterX, centerY, letter, color);
  drawRichText(context, reading, meterX + METER_RADIUS_PX + 6, centerY, color, LABEL_TEXT_PX, 'left', 'middle');
};

/** The usual voltmeter drop below a horizontal part. */
export const voltmeterBelow = (context: Context, left: number, right: number, y: number, isTeaching: boolean, reading: string) =>
  meterLoopH(context, left, right, y, VOLTMETER_DROP_PX, 'V', voltmeterColor(isTeaching), reading);

/** The usual voltmeter loop to the right of a vertical part. */
export const voltmeterRight = (context: Context, x: number, top: number, bottom: number, isTeaching: boolean, reading: string, drop = VOLTMETER_DROP_PX) =>
  meterLoopV(context, x, top, bottom, drop, 'V', voltmeterColor(isTeaching), reading);

/** A place for an ammeter in a wire: a small ring with its name, or the meter and its reading once one is connected. */
export const drawAmmeterSlot = (context: Context, x: number, y: number, isVertical: boolean, name: string, isTeaching: boolean, reading?: string) => {
  const labelX = isVertical ? x + SLOT_LABEL_GAP_PX - 8 : x;
  const labelY = isVertical ? y : y + SLOT_LABEL_GAP_PX;
  const align = isVertical ? 'left' : 'center';

  if (reading === undefined) {
    context.fillStyle = palette.background;
    context.beginPath();
    context.arc(x, y, SLOT_RADIUS, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = palette.muted;
    context.lineWidth = STROKE_PX;
    context.stroke();
    drawRichText(context, name, labelX, labelY, palette.muted, 11, align, 'middle');
    return;
  }

  const color = ammeterColor(isTeaching);

  drawMeter(context, x, y, 'A', color);
  drawRichText(context, reading, labelX, labelY, color, LABEL_TEXT_PX, align, 'middle');
};
