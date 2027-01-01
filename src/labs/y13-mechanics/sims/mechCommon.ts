import { palette } from '../../../simulation/palette';
import { drawRichText, type TextAlign, type TextBase } from '../../../simulation/richText';
import { NARROW_WIDTH_PX } from '../../../simulation/SimulationCanvas';

export const G0 = 9.81;
export const PANEL_BORDER = '#26324d';
export const BAR_BACK = '#141c30';
export const BAR_BORDER = '#33405e';
export const TAU = 2 * Math.PI;

const ZERO_WIDTH_SPACE = '​';

export const isNarrow = (width: number) => width < NARROW_WIDTH_PX;

/** Text drawn exactly as written, with no subscript or superscript reading. */
export const plain = (context: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, size: number, align?: TextAlign, base?: TextBase) =>
  drawRichText(context, ZERO_WIDTH_SPACE + text, x, y, color, size, align, base);

export const panel = (context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) => {
  context.fillStyle = 'rgba(255,255,255,.03)';
  context.fillRect(x, y, width, height);
  context.strokeStyle = PANEL_BORDER;
  context.lineWidth = 1;
  context.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
};

/** A vertical bar filled from the bottom by `fraction`, with a label under it and an optional value over it. */
export const bar = (context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, fraction: number, color: string, label?: string, value?: string) => {
  context.fillStyle = BAR_BACK;
  context.fillRect(x, y, width, height);
  context.fillStyle = color;
  const filled = Math.max(0, Math.min(1, fraction));
  context.fillRect(x, y + height * (1 - filled), width, height * filled);
  context.strokeStyle = BAR_BORDER;
  context.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
  if (label) drawRichText(context, label, x + width / 2, y + height + 14, palette.ink, 12, 'center');
  if (value) plain(context, value, x + width / 2, y - 6, palette.muted, 10, 'center');
};

export const circle = (context: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string | CanvasGradient) => {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
  context.fill();
};

export const withCommas = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
