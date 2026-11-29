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

export type Rgb = readonly [number, number, number];

/** Reads a #rrggbb colour. */
export const hexToRgb = (hex: string): Rgb => {
  const value = Number.parseInt(hex.slice(1), 16);

  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

export const mixRgb = (from: Rgb, to: Rgb, amount: number): Rgb => [from[0] + (to[0] - from[0]) * amount, from[1] + (to[1] - from[1]) * amount, from[2] + (to[2] - from[2]) * amount];

/** A horizontal span with a short tick at each end. */
export const bracket = (context: Context, x1: number, x2: number, y: number, color: string, width = 1.5, tick = 5) => {
  line(context, x1, y, x2, y, color, width);
  line(context, x1, y - tick, x1, y + tick, color, width);
  line(context, x2, y - tick, x2, y + tick, color, width);
};

/** Pointer position in canvas pixels, from the canvas the handler is attached to. */
export const pointerOnCanvas = (event: { readonly clientX: number; readonly clientY: number; readonly currentTarget: HTMLCanvasElement }): readonly [number, number] => {
  const box = event.currentTarget.getBoundingClientRect();

  return [event.clientX - box.left, event.clientY - box.top];
};

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Lines through the given canvas points, as one stroked path. */
export const polyline = (context: Context, points: readonly (readonly [number, number])[], color: string, width: number) => {
  context.strokeStyle = color;
  context.lineWidth = width;
  context.beginPath();
  points.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.stroke();
};
