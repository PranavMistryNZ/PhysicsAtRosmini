import { palette } from '../../simulation/palette';

const SYMBOL_RADIUS_PX = 5;
const CROSS_HALF_PX = 3.3;
const DOT_RADIUS_PX = 1.6;
const SYMBOL_ALPHA = 0.55;

/** Crosses for a field into the page and dots for a field out of it, spread across a region. */
export const fieldSymbols = (context: CanvasRenderingContext2D, left: number, top: number, right: number, bottom: number, isIntoPage: boolean, step: number, color: string = palette.violet) => {
  context.save();
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = 1.2;
  context.globalAlpha = SYMBOL_ALPHA;
  for (let x = left + step / 2; x < right; x += step) {
    for (let y = top + step / 2; y < bottom; y += step) {
      context.beginPath();
      context.arc(x, y, SYMBOL_RADIUS_PX, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      if (isIntoPage) {
        context.moveTo(x - CROSS_HALF_PX, y - CROSS_HALF_PX);
        context.lineTo(x + CROSS_HALF_PX, y + CROSS_HALF_PX);
        context.moveTo(x + CROSS_HALF_PX, y - CROSS_HALF_PX);
        context.lineTo(x - CROSS_HALF_PX, y + CROSS_HALF_PX);
        context.stroke();
      } else {
        context.arc(x, y, DOT_RADIUS_PX, 0, Math.PI * 2);
        context.fill();
      }
    }
  }
  context.restore();
};
