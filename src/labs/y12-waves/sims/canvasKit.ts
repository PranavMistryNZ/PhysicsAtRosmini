import { line } from '../../../simulation/drawing';

type Context = CanvasRenderingContext2D;

export const dot = (context: Context, x: number, y: number, radius: number, color: string, alpha = 1) => {
  context.globalAlpha = alpha;
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, 2 * Math.PI);
  context.fill();
  context.globalAlpha = 1;
};

/** A horizontal span with a short tick at each end. */
export const bracket = (context: Context, x1: number, x2: number, y: number, color: string, width = 1.5, tick = 5) => {
  line(context, x1, y, x2, y, color, width);
  line(context, x1, y - tick, x1, y + tick, color, width);
  line(context, x2, y - tick, x2, y + tick, color, width);
};

/** Lines through the given canvas points, as one stroked path. */
export const polyline = (context: Context, points: readonly (readonly [number, number])[], color: string, width: number) => {
  context.strokeStyle = color;
  context.lineWidth = width;
  context.beginPath();
  points.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.stroke();
};
