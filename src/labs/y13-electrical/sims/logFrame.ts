import { line } from '../../../simulation/drawing';
import { eng } from '../../../simulation/format';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';

type Area = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
type Range = { readonly xMin: number; readonly xMax: number; readonly yMin: number; readonly yMax: number };
type Labels = { readonly y: string; readonly x?: string; readonly isYLog: boolean };

const LINEAR_GRID_LINES = 4;
const FLOOR_SCALE = 1e-3;

/** A graph with a log frequency axis, and a log or linear y axis. Returns the maps from data to canvas positions. */
export const logFrame = (c: CanvasRenderingContext2D, { x, y, width, height }: Area, { xMin, xMax, yMin, yMax }: Range, { y: yLabel, x: xLabel, isYLog }: Labels) => {
  const lowX = Math.log10(xMin);
  const highX = Math.log10(xMax);
  const toX = (value: number) => x + ((Math.log10(value) - lowX) / (highX - lowX)) * width;
  const toY = isYLog
    ? (value: number) => y + height - ((Math.log10(Math.max(value, yMin * FLOOR_SCALE)) - Math.log10(yMin)) / (Math.log10(yMax) - Math.log10(yMin))) * height
    : (value: number) => y + height - ((value - yMin) / (yMax - yMin)) * height;

  for (let exponent = Math.ceil(lowX); exponent <= highX; exponent++) {
    const gridX = toX(10 ** exponent);
    line(c, gridX, y, gridX, y + height, palette.grid, 1);
    drawRichText(c, eng(10 ** exponent, 'Hz', 1).replace(' ', ''), gridX, y + height + 13, palette.muted, 10, 'center');
  }
  if (isYLog) {
    for (let exponent = Math.ceil(Math.log10(yMin)); exponent <= Math.log10(yMax); exponent++) {
      const gridY = toY(10 ** exponent);
      line(c, x, gridY, x + width, gridY, palette.grid, 1);
      drawRichText(c, eng(10 ** exponent, 'Ω', 1), x - 4, gridY, palette.muted, 10, 'right', 'middle');
    }
  } else {
    for (let i = 0; i <= LINEAR_GRID_LINES; i++) line(c, x, y + (height * i) / LINEAR_GRID_LINES, x + width, y + (height * i) / LINEAR_GRID_LINES, palette.grid, 1);
  }
  line(c, x, y, x, y + height, palette.axis, 1.3);
  line(c, x, y + height, x + width, y + height, palette.axis, 1.3);
  drawRichText(c, yLabel, x + 4, y + 12, palette.ink, 12);
  if (xLabel) drawRichText(c, xLabel, x + width - 3, y + height - 5, palette.muted, 10, 'right');

  return { toX, toY };
};
